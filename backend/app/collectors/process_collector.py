from typing import Optional, List
from datetime import datetime, timezone
import psutil

from backend.app.models.envelope import ResponseEnvelope, DataStatus
from backend.app.models.process_models import ProcessListData, ProcessItem

def collect_processes(
    sort_by: str = "cpu_percent",
    order: str = "desc",
    search: Optional[str] = None,
    limit: int = 100,
    offset: int = 0
) -> ResponseEnvelope[ProcessListData]:
    """
    Safely iterates active Windows processes without terminating, modifying,
    or injecting into any process. Handles AccessDenied and NoSuchProcess gracefully.
    """
    source = "psutil:process_iter"
    valid_sort_fields = {"cpu_percent", "memory_percent", "name", "pid", "memory_bytes"}
    if sort_by not in valid_sort_fields:
        sort_by = "cpu_percent"

    is_descending = (order.lower() == "desc")
    items: List[ProcessItem] = []
    restricted_count = 0

    try:
        # psutil.process_iter is fast and catches processes exiting in-flight
        for proc in psutil.process_iter(
            attrs=["pid", "name", "username", "cpu_percent", "memory_percent", "memory_info", "status", "create_time"]
        ):
            try:
                info = proc.info
                pid = info.get("pid")
                if pid is None:
                    continue

                name = info.get("name") or "Unknown"
                username = info.get("username")
                cpu = info.get("cpu_percent") or 0.0
                mem_pct = info.get("memory_percent") or 0.0
                mem_info = info.get("memory_info")
                mem_bytes = mem_info.rss if mem_info else None
                status = info.get("status") or "running"

                created_ts = info.get("create_time")
                created_dt = None
                if created_ts:
                    try:
                        created_dt = datetime.fromtimestamp(created_ts, tz=timezone.utc)
                    except Exception:
                        pass

                # If username is None and name is known, it was access restricted by Windows system
                if username is None and pid != 0:
                    restricted_count += 1

                # Apply search filter if provided
                if search:
                    q = search.lower()
                    if q not in name.lower() and (not username or q not in username.lower()):
                        continue

                items.append(
                    ProcessItem(
                        pid=pid,
                        name=name,
                        username=username,
                        cpu_percent=round(cpu, 1),
                        memory_percent=round(mem_pct, 2),
                        memory_bytes=mem_bytes,
                        status=status,
                        created_at=created_dt,
                    )
                )
            except (psutil.NoSuchProcess, psutil.ZombieProcess):
                # Process exited between iteration and query; ignore gracefully
                continue
            except psutil.AccessDenied:
                restricted_count += 1
                continue

        total_count = len(items)

        # Sort items
        def get_sort_key(item: ProcessItem):
            val = getattr(item, sort_by, None)
            if val is None:
                return "" if isinstance(val, str) else 0
            if isinstance(val, str):
                return val.lower()
            return val

        items.sort(key=get_sort_key, reverse=is_descending)

        # Paginate
        paginated_items = items[offset : offset + limit]

        data = ProcessListData(
            total_count=total_count,
            returned_count=len(paginated_items),
            sort_by=sort_by,
            order=order,
            processes=paginated_items,
            access_restricted_count=restricted_count,
        )

        return ResponseEnvelope.success(data=data, source=source)
    except Exception as e:
        return ResponseEnvelope.error_response(
            source=source,
            error_message=f"Failed to enumerate processes: {str(e)}"
        )
