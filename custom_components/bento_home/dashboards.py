"""Create and remove the Bento dashboards on the server, without a browser."""

from __future__ import annotations

import inspect
import logging
from typing import TYPE_CHECKING, Any

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant

from .const import DASHBOARD_MODES, DASHBOARD_URLS

if TYPE_CHECKING:
    from . import BentoData

_LOGGER = logging.getLogger(__name__)

STRATEGY = "custom:bento-home"
TITLES = {
    "de": {"phone": "Bento Handy", "tablet": "Bento Tablet"},
    "en": {"phone": "Bento Phone", "tablet": "Bento Tablet"},
}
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


async def async_sync_dashboards(hass: HomeAssistant, data: BentoData) -> bool:
    """Make the dashboards match the options. Returns False when it could not."""
    collection = _collection(hass)
    if collection is None:
        _LOGGER.debug("Dashboards collection not found; the browser will create them")
        return False
    lang = "de" if (hass.config.language or "").startswith("de") else "en"
    changed = False
    try:
        items = list(collection.async_items())
        for mode in DASHBOARD_MODES:
            url = DASHBOARD_URLS[mode]
            existing = next((i for i in items if i.get("url_path") == url), None)
            if mode in data.wanted:
                if existing is None and mode not in data.created:
                    await collection.async_create_item(
                        {
                            "url_path": url,
                            "title": TITLES[lang][mode],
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

