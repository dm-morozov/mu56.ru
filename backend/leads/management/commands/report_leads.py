"""Read-only aggregates for comparing the database with analytics."""
import json
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from django.core.management.base import BaseCommand, CommandError
from django.db.models import Count, F, OuterRef, Subquery
from django.db.models.fields.json import KT
from django.utils import timezone

from catalog.models import Offering
from leads.models import Lead, TelegramNotification


class Command(BaseCommand):
    help = "Агрегаты заявок за даты Оренбурга; без персональных данных и отправки Telegram."

    def add_arguments(self, parser):
        parser.add_argument("--start", required=True, help="Первый день, YYYY-MM-DD (включительно).")
        parser.add_argument("--end", required=True, help="Последний день, YYYY-MM-DD (включительно).")
        parser.add_argument(
            "--program-outcomes", action="store_true",
            help="Сгруппировать заявки по исходной программе, программе после обсуждения и текущему статусу.",
        )

        parser.add_argument(
            "--by-character", action="store_true",
            help="Добавить совместную разбивку по программе, персонажам и текущему статусу.",
        )

    def handle(self, *args, **options):
        try:
            start, end = date.fromisoformat(options["start"]), date.fromisoformat(options["end"])
            if start > end:
                raise ValueError
            next_day = end + timedelta(days=1)
        except (ValueError, OverflowError):
            raise CommandError("Укажите корректные даты YYYY-MM-DD: start не позже end.") from None
        region = ZoneInfo("Asia/Yekaterinburg")
        lower = datetime.combine(start, time.min, tzinfo=region)
        upper = datetime.combine(next_day, time.min, tzinfo=region)
        leads = Lead.objects.filter(created_at__gte=lower, created_at__lt=upper)
        notifications = TelegramNotification.objects.filter(lead__in=leads)

        def grouped(queryset, field):
            # Explicit order clears model ordering; one count per group.
            return [
                {"value": row[field], "count": row["count"]}
                for row in queryset.order_by(field).values(field).annotate(count=Count("pk"))
            ]

        total = leads.count()
        report = {
            "schema": "lead-aggregates-v1",
            "period": {"start": start.isoformat(), "end": end.isoformat(), "timezone": str(region)},
            "test_leads": "included; no reliable test marker exists",
            "leads": total,
            "by_status": grouped(leads, "status"),
            "by_program": grouped(leads, "offering__slug"),
            "telegram": {
                "by_status": grouped(notifications, "status"),
                "without_notification": total - notifications.count(),
            },
            "notes": [
                "Counts describe saved leads, not unique customers or paid orders.",
                "Statuses and notification states are current, not historical snapshots.",
                "Do not compare directly with analytics event counts; use visits with goals.",
            ],
        }
        if options["program_outcomes"]:
            # Only catalogue slugs may leave the report, including unlisted programmes.
            # A missing or unrecognised snapshot is not the manager's current selection.
            known_program = Offering.objects.filter(slug=OuterRef("snapshot_slug")).order_by().values("slug")
            fields = ("requested_program", "current_program", "status")
            rows = leads.alias(snapshot_slug=KT("selection_snapshot__offering__slug")).annotate(
                requested_program=Subquery(known_program[:1]),
                current_program=F("offering__slug"),
            ).values(*fields).order_by(*fields).annotate(count=Count("pk"))
            report["program_outcomes"] = list(rows)
            report["program_outcomes_generated_at"] = timezone.now().astimezone(region).isoformat(timespec="seconds")
        if options["by_character"]:
            fields = ("offering__slug", "character__slug", "second_character__slug", "status")
            rows = leads.order_by(*fields).values(*fields).annotate(count=Count("pk"))
            report["by_program_character_status"] = [
                {
                    "program": row["offering__slug"],
                    "character": row["character__slug"],
                    "second_character": row["second_character__slug"],
                    "status": row["status"],
                    "count": row["count"],
                }
                for row in rows
            ]
        self.stdout.write(json.dumps(report, ensure_ascii=False, indent=2))
