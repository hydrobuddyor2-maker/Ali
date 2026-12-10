"""Authorization and conflict rules for opt-in workspace preference synchronization.

No network endpoint is exposed by this module. The eventual server must resolve
identity and membership from authenticated server-side records and persist the
returned change using an atomic compare-and-swap in its authoritative store.
Scientific records, credentials and industrial commands are outside this scope.
"""

from __future__ import annotations

from collections.abc import Mapping, Set
from dataclasses import dataclass
from enum import Enum


class Role(str, Enum):
    OWNER = "owner"
    EDITOR = "editor"
    VIEWER = "viewer"


class Action(str, Enum):
    READ = "read"
    WRITE = "write"
    MANAGE_MEMBERS = "manage_members"


class AccessDenied(PermissionError):
    """The authenticated user lacks workspace membership or permission."""


class RevisionConflict(ValueError):
    """A write was based on a stale revision."""


@dataclass(frozen=True)
class Principal:
    subject: str


@dataclass(frozen=True)
class WorkspaceMembership:
    workspace_id: str
    subject: str
    role: Role


@dataclass(frozen=True)
class PreferenceRevision:
    workspace_id: str
    revision: int
    values: Mapping[str, str | int]


SYNC_FIELDS = frozenset({"theme", "locale", "ui_scale", "volume_unit", "solid_dose_unit", "liquid_dose_unit"})
ROLE_ACTIONS = {
    Role.OWNER: frozenset({Action.READ, Action.WRITE, Action.MANAGE_MEMBERS}),
    Role.EDITOR: frozenset({Action.READ, Action.WRITE}),
    Role.VIEWER: frozenset({Action.READ}),
}


def require_access(
    principal: Principal,
    workspace_id: str,
    membership: WorkspaceMembership | None,
    action: Action,
) -> None:
    """Use only membership loaded by the server, never roles from client input."""
    if (
        not principal.subject
        or not workspace_id
        or membership is None
        or membership.subject != principal.subject
        or membership.workspace_id != workspace_id
        or action not in ROLE_ACTIONS.get(membership.role, ())
    ):
        raise AccessDenied("Workspace permission denied")


def update_membership(
    principal: Principal,
    workspace_id: str,
    memberships: Mapping[str, WorkspaceMembership],
    subject: str,
    role: Role | None,
) -> dict[str, WorkspaceMembership]:
    """Return a membership change; caller persists it atomically under server authorization."""
    require_access(principal, workspace_id, memberships.get(principal.subject), Action.MANAGE_MEMBERS)
    if not subject or (role is not None and not isinstance(role, Role)):
        raise ValueError("Invalid member")
    if any(key != item.subject or item.workspace_id != workspace_id for key, item in memberships.items()):
        raise ValueError("Invalid membership collection")
    result = dict(memberships)
    if role is None:
        result.pop(subject, None)
    else:
        result[subject] = WorkspaceMembership(workspace_id, subject, role)
    if not any(item.role is Role.OWNER for item in result.values()):
        raise AccessDenied("Cannot remove the last owner")
    return result


def read_preferences(
    principal: Principal, membership: WorkspaceMembership | None, current: PreferenceRevision
) -> PreferenceRevision:
    require_access(principal, current.workspace_id, membership, Action.READ)
    # Do not leak new or unrelated fields if a storage migration introduces them.
    return PreferenceRevision(
        current.workspace_id,
        current.revision,
        {key: value for key, value in current.values.items() if key in SYNC_FIELDS},
    )


def prepare_preference_write(
    principal: Principal,
    membership: WorkspaceMembership | None,
    current: PreferenceRevision,
    expected_revision: int,
    changes: Mapping[str, str | int],
    allowed_values: Mapping[str, Set[str | int]],
) -> PreferenceRevision:
    """Validate a scoped patch. Storage must CAS expected_revision in the same transaction."""
    require_access(principal, current.workspace_id, membership, Action.WRITE)
    if type(expected_revision) is not int or expected_revision != current.revision:
        raise RevisionConflict("Preference revision changed; reload before retrying")
    if not changes or not changes.keys() <= SYNC_FIELDS:
        raise ValueError("Unsupported preference scope")
    for key, value in changes.items():
        expected_type = int if key == "ui_scale" else str
        if type(value) is not expected_type or value not in allowed_values.get(key, ()):
            raise ValueError("Unsupported preference value")
    values = dict(read_preferences(principal, membership, current).values)
    values.update(changes)
    return PreferenceRevision(current.workspace_id, current.revision + 1, values)
