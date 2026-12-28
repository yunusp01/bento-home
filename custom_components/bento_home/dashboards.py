"""Register the frontend file as a dashboard resource.

The dashboards themselves are created, renamed and removed in the browser, with
Home Assistant's own websocket commands, when an admin asks for it.
"""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.core import HomeAssistant

_LOGGER = logging.getLogger(__name__)

def _resources(hass: HomeAssistant) -> Any | None:
    from homeassistant.components.lovelace.const import LOVELACE_DATA  # noqa: PLC0415

    data = hass.data.get(LOVELACE_DATA)
    if not data or data.resource_mode != "storage":
        return None
    return data.resources


async def async_register_resource(hass: HomeAssistant, url_base: str, url: str) -> bool:
    """Add the frontend file as a dashboard resource.

    Dashboards wait for their resources before they build, so the strategy is
    always there in time, also in the companion apps. The extra-module route
    alone can come too late.
    """
    resources = _resources(hass)
    if resources is None:
        _LOGGER.info("Dashboard resources are in YAML mode; add %s as a module resource", url)
        return False
    try:
        items = await _items(resources)
        ours = [i for i in items if str(i.get("url", "")).startswith(url_base + "/")]
        if not ours:
            await resources.async_create_item({"res_type": "module", "url": url})
        else:
            if ours[0].get("url") != url:
                await resources.async_update_item(ours[0]["id"], {"res_type": "module", "url": url})
            for extra in ours[1:]:
                await resources.async_delete_item(extra["id"])
    except Exception:  # noqa: BLE001 - the extra-module route still loads it
        _LOGGER.warning("Could not register the Bento dashboard resource", exc_info=True)
        return False
    return True


async def async_remove_resource(hass: HomeAssistant, url_base: str) -> None:
    """Remove the resource again when the integration is deleted."""
    resources = _resources(hass)
    if resources is None:
        return
    try:
        for item in await _items(resources):
            if str(item.get("url", "")).startswith(url_base + "/"):
                await resources.async_delete_item(item["id"])
    except Exception:  # noqa: BLE001
        _LOGGER.warning("Could not remove the Bento dashboard resource", exc_info=True)


async def _items(resources: Any) -> list[dict[str, Any]]:
    if not getattr(resources, "loaded", True):
        await resources.async_get_info()  # loads the stored list
    return list(resources.async_items())
