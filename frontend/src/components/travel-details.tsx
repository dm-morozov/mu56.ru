import { travelAgreement } from "@/lib/travel";

export function TravelDetails() {
  return <details className="travel-details">
    <summary>Как пригласить героя за город?</summary>
    <p>{travelAgreement} В поле «Пожелания» укажите посёлок или название СНТ и ориентир у въезда. Проверим маршрут и уточним стоимость дороги до бронирования.</p>
  </details>;
}
