"""Tell the user in Settings > Repairs when a sensor chosen in Bento Home is gone."""

from __future__ import annotations

import re
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import issue_registry as ir

from .const import DOMAIN

ISSUE_MISSING = "missing_entities"
_ENTITY = re.compile(r"^[a-z_]+\.[a-z0-9_]+$")


def configured_entities(options: dict[str, Any]) -> list[str]:
    """Every entity id stored anywhere in the options, nested ones included."""
    found: list[str] = []

    def walk(value: Any) -> None:
        if isinstance(value, dict):
            for inner in value.values():
                walk(inner)
        elif isinstance(value, (list, tuple)):
            for inner in value:
                walk(inner)
        elif isinstance(value, str) and _ENTITY.match(value) and value not in found:
            found.append(value)

    walk(options)
    return found


@callback
def async_check_entities(hass: HomeAssistant, options: dict[str, Any]) -> list[str]:
    """Create or clear the repair issue and return the missing entities."""
    missing = [entity_id for entity_id in configured_entities(options) if hass.states.get(entity_id) is None]
    if missing:
        ir.async_create_issue(
            hass,
            DOMAIN,
            ISSUE_MISSING,
            is_fixable=False,
            is_persistent=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key=ISSUE_MISSING,
            translation_placeholders={"entities": "\n".join(f"- {e}" for e in missing)},
        )
    else:
        ir.async_delete_issue(hass, DOMAIN, ISSUE_MISSING)
    return missing
