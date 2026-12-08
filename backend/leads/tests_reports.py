import json
from datetime import datetime, timezone
from io import StringIO
from unittest.mock import patch

from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import TestCase

from catalog.models import Character, Offering
from leads.models import Lead, TelegramNotification


class LeadReportTests(TestCase):
    def create_at(self, timestamp, status=Lead.Status.NEW, **choices):
        lead = Lead.objects.create(
            name="Private client", phone="+79031112233", comment="Private wishes",
            location="Private address", manager_notes="Private note", status=status,
            consent_at=datetime.now(timezone.utc), consent_version="test", **choices,
        )
        Lead.objects.filter(pk=lead.pk).update(created_at=datetime.fromisoformat(timestamp))
        return lead

    def test_orenburg_day_boundaries_counts_and_privacy(self):
        self.create_at("2026-10-08T18:59:59+00:00")
        first = self.create_at("2026-10-08T19:00:00+00:00")
        self.create_at("2026-10-09T18:59:59+00:00", Lead.Status.CONFIRMED)
        self.create_at("2026-10-09T19:00:00+00:00")
        TelegramNotification.objects.create(lead=first, status=TelegramNotification.Status.SENT)
        output = StringIO()
        call_command("report_leads", start="2026-10-09", end="2026-10-09", stdout=output)
        raw = output.getvalue()
        report = json.loads(raw)
        self.assertEqual(report["leads"], 2)
        self.assertEqual(report["by_program"], [{"value": None, "count": 2}])
        self.assertEqual(report["by_status"], [{"value": "confirmed", "count": 1}, {"value": "new", "count": 1}])
        self.assertEqual(report["telegram"]["without_notification"], 1)
        self.assertEqual(report["telegram"]["by_status"], [{"value": "sent", "count": 1}])
        for private in ["Private", "+79031112233", str(first.pk)]:
            self.assertNotIn(private, raw)
        self.assertEqual(Lead.objects.count(), 4)
        self.assertEqual(TelegramNotification.objects.get(lead=first).attempts, 0)

    def test_invalid_period_and_empty_result(self):
        for start, end in [("wrong", "2026-10-09"), ("2026-10-10", "2026-10-09"), ("2026-10-09", "9999-12-31")]:
            with self.subTest(start=start, end=end), self.assertRaises(CommandError):
                call_command("report_leads", start=start, end=end, stdout=StringIO())
        output = StringIO()
        call_command("report_leads", start="2026-10-09", end="2026-10-09", stdout=output)
        self.assertEqual(json.loads(output.getvalue())["leads"], 0)

    def test_program_outcomes_use_original_selection_and_current_status(self):
        bumblebee = Offering.objects.create(name="Бамблби", slug="bumblebee", kind=Offering.Kind.TRANSFORMER, is_listed=False)
        optimus = Offering.objects.create(name="Оптимус", slug="optimus-prime", kind=Offering.Kind.TRANSFORMER)
        snapshot = {"offering": {"slug": bumblebee.slug, "name": "Private snapshot text"}}
        start = "2026-12-07T19:00:00+00:00"
        last = "2026-12-14T18:59:59+00:00"
        self.create_at("2026-12-07T18:59:59+00:00", Lead.Status.CONFIRMED)
        self.create_at(start, Lead.Status.CONFIRMED, offering=optimus, selection_snapshot=snapshot)
        self.create_at(last, Lead.Status.CONFIRMED, offering=optimus, selection_snapshot=snapshot)
        self.create_at(last, Lead.Status.CANCELLED, offering=bumblebee, selection_snapshot=snapshot)
        self.create_at(last, offering=bumblebee, selection_snapshot=snapshot)
        self.create_at(last, offering=optimus)  # Legacy record without a snapshot.
        self.create_at(last, selection_snapshot={"offering": None})
        self.create_at(last, selection_snapshot={"offering": {"slug": "private-note"}})
        self.create_at("2026-12-14T19:00:00+00:00", Lead.Status.CONFIRMED)

        def report(**options):
            output = StringIO()
            call_command("report_leads", start="2026-12-08", end="2026-12-14", stdout=output, **options)
            return json.loads(output.getvalue())

        ordinary = report()
        detailed = report(program_outcomes=True)
        rows = detailed.pop("program_outcomes")
        generated_at = datetime.fromisoformat(detailed.pop("program_outcomes_generated_at"))
        self.assertEqual(generated_at.strftime("%z"), "+0500")
        self.assertNotIn("program_outcomes", ordinary)
        self.assertEqual(detailed, ordinary)
        self.assertEqual(ordinary["leads"], 7)
        self.assertEqual(sum(row["count"] for row in rows), ordinary["leads"])
        expected = [
            ("bumblebee", "optimus-prime", "confirmed", 2),
            ("bumblebee", "bumblebee", "cancelled", 1),
            ("bumblebee", "bumblebee", "new", 1),
            (None, "optimus-prime", "new", 1),
            (None, None, "new", 2),
        ]
        self.assertCountEqual(rows, [
            {"requested_program": original, "current_program": current, "status": status, "count": count}
            for original, current, status, count in expected
        ])

    def test_outcome_stays_in_week_of_lead_creation_after_confirmation_or_cancellation(self):
        lead = self.create_at("2026-12-06T09:00:00+00:00")
        states = [
            (Lead.Status.NEW, "2026-12-07T10:00:00+00:00", "2026-12-07T15:00:00+05:00"),
            (Lead.Status.CONFIRMED, "2026-12-08T10:00:00+00:00", "2026-12-08T15:00:00+05:00"),
            (Lead.Status.CANCELLED, "2026-12-09T10:00:00+00:00", "2026-12-09T15:00:00+05:00"),
        ]
        for status, utc_timestamp, local_timestamp in states:
            with self.subTest(status=status):
                Lead.objects.filter(pk=lead.pk).update(status=status)
                now = datetime.fromisoformat(utc_timestamp)
                with patch("leads.management.commands.report_leads.timezone.now", return_value=now):
                    before = StringIO()
                    after = StringIO()
                    call_command("report_leads", start="2026-11-30", end="2026-12-06", program_outcomes=True, stdout=before)
                    call_command("report_leads", start="2026-12-07", end="2026-12-13", program_outcomes=True, stdout=after)
                earlier = json.loads(before.getvalue())
                later = json.loads(after.getvalue())
                self.assertEqual(earlier["program_outcomes_generated_at"], local_timestamp)
                self.assertEqual(earlier["leads"], 1)
                self.assertEqual([(row["status"], row["count"]) for row in earlier["program_outcomes"]], [(status, 1)])
                self.assertEqual(later["leads"], 0)
                self.assertEqual(later["program_outcomes"], [])

    def test_optional_character_breakdown_preserves_status_and_missing_choices(self):
        offering = Offering.objects.create(name="Оптимус", slug="optimus-prime", kind=Offering.Kind.TRANSFORMER)
        spider = Character.objects.create(name="Человек-паук", slug="spider-man", category="Герои")
        turtle = Character.objects.create(name="Леонардо", slug="ninja-turtle", category="Герои")
        timestamp = "2026-10-09T12:00:00+00:00"
        confirmed = self.create_at(timestamp, Lead.Status.CONFIRMED)
        new = self.create_at(timestamp)
        Lead.objects.filter(pk__in=[confirmed.pk, new.pk]).update(offering=offering, character=spider)
        Lead.objects.filter(pk=confirmed.pk).update(second_character=turtle)
        self.create_at(timestamp)

        output = StringIO()
        call_command("report_leads", start="2026-10-09", end="2026-10-09", by_character=True, stdout=output)
        raw = output.getvalue()
        rows = json.loads(raw)["by_program_character_status"]
        self.assertEqual(sum(row["count"] for row in rows), 3)
        self.assertIn({"program": "optimus-prime", "character": "spider-man", "second_character": "ninja-turtle", "status": "confirmed", "count": 1}, rows)
        self.assertIn({"program": "optimus-prime", "character": "spider-man", "second_character": None, "status": "new", "count": 1}, rows)
        self.assertIn({"program": None, "character": None, "second_character": None, "status": "new", "count": 1}, rows)
        self.assertNotIn("+79031112233", raw)
        self.assertNotIn(str(confirmed.pk), raw)

        ordinary = StringIO()
        call_command("report_leads", start="2026-10-09", end="2026-10-09", stdout=ordinary)
        self.assertNotIn("by_program_character_status", json.loads(ordinary.getvalue()))
        together = StringIO()
        call_command("report_leads", start="2026-10-09", end="2026-10-09",
                     by_character=True, program_outcomes=True, stdout=together)
        combined = json.loads(together.getvalue())
        self.assertEqual(combined["by_program_character_status"], rows)
        self.assertEqual(sum(row["count"] for row in combined["program_outcomes"]), 3)
        self.assertIn("program_outcomes_generated_at", combined)
