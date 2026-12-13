"""Create and remove the Bento dashboards on the server, without a browser."""

from __future__ import annotations

import inspect
import logging
from typing import TYPE_CHECKING, Any

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from .const import DASHBOARD_MODES, DASHBOARD_URLS, TITLE_KEYS, default_title

if TYPE_CHECKING:
    from . import BentoData

_LOGGER = logging.getLogger(__name__)

STRATEGY = "custom:bento-home"
ICONS = {"phone": "mdi:cellphone", "tablet": "mdi:tablet-dashboard"}


def _collection(hass: HomeAssistant) -> Any | None:
    """The dashboards collection behind Home Assistant's own create command.

    Home Assistant offers no public call for this, so it is found through the
    websocket command it registers. If that ever changes, the browser creates
    the dashboards instead (see the frontend code).
    """
    handlers = hass.data.get(websocket_api.DOMAIN) or {}
    entry = handlers.get("lovelace/dashboards/create")
    if not entry:
        return None
    owner = getattr(inspect.unwrap(entry[0]), "__self__", None)
    collection = getattr(owner, "storage_collection", None)
    if collection is None or not hasattr(collection, "async_create_item"):
        return None
    return collection


def _dashboard(hass: HomeAssistant, url_path: str) -> Any | None:
    from homeassistant.components.lovelace.const import LOVELACE_DATA  # noqa: PLC0415

    data = hass.data.get(LOVELACE_DATA)
    return data.dashboards.get(url_path) if data else None


async def async_sync_dashboards(hass: HomeAssistant, data: BentoData, options: Any = None) -> bool:
    """Make the dashboards match the options. Returns False when it could not."""
    collection = _collection(hass)
    if collection is None:
        _LOGGER.debug("Dashboards collection not found; the browser will create them")
        return False
    options = options or {}
    changed = False
    try:
        items = list(collection.async_items())
        for mode in DASHBOARD_MODES:
            url = DASHBOARD_URLS[mode]
            existing = next((i for i in items if i.get("url_path") == url), None)
            title = options.get(TITLE_KEYS[mode]) or default_title(hass.config.language, mode)
            if mode in data.wanted:
                if existing is not None and existing.get("title") != title and mode in data.created:
                    # Renamed in the options: follow, but only for dashboards Bento created.
                    await collection.async_update_item(existing["id"], {"title": title})
                if existing is None and mode not in data.created:
                    await collection.async_create_item(
                        {
                            "url_path": url,
                            "title": title,
                            "icon": ICONS[mode],
                            "show_in_sidebar": True,
                            "require_admin": False,
                            "mode": "storage",
                        }
                    )
                    if (dash := _dashboard(hass, url)) is not None:
                        await dash.async_save({"strategy": {"type": STRATEGY, "mode": mode}})
                if mode not in data.created:
                    data.created.add(mode)
                    changed = True
            else:
                if existing is not None and (dash := _dashboard(hass, url)) is not None:
                    try:
                        conf = await dash.async_load(False)
                    except Exception:  # noqa: BLE001 - no config means nothing of ours to keep
                        conf = {}
                    # Only remove it while it is still ours, never one the user took over.
                    if (conf or {}).get("strategy", {}).get("type") == STRATEGY:
                        await collection.async_delete_item(existing["id"])
                if mode in data.created:
                    data.created.discard(mode)
                    changed = True
    except Exception:  # noqa: BLE001 - never break setup over a dashboard
        _LOGGER.warning("Could not create the Bento dashboards", exc_info=True)
        return False
    if changed:
        await data.store.async_save({"created": sorted(data.created)})
    return True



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


async def async_remove_dashboards(hass: HomeAssistant) -> None:
    """Delete Bento's dashboards when the integration is deleted, unless the user took one over."""
    collection = _collection(hass)
    if collection is None:
        return
    try:
        for item in list(collection.async_items()):
            if item.get("url_path") not in DASHBOARD_URLS.values():
                continue
            dash = _dashboard(hass, item["url_path"])
            try:
                conf = await dash.async_load(False) if dash is not None else {}
            except Exception:  # noqa: BLE001 - nothing stored means nothing of the user's to keep
                conf = {}
            if (conf or {}).get("strategy", {}).get("type") == STRATEGY:
                await collection.async_delete_item(item["id"])
    except Exception:  # noqa: BLE001 - never block the removal over a dashboard
        _LOGGER.warning("Could not remove the Bento dashboards", exc_info=True)
