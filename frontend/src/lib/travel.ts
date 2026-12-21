// The booking team confirms the route and travel fee for each address.
export const travelDistance = "до 100 км";
export const travelAgreement = `Выезд по области ${travelDistance} от Оренбурга согласуем заранее.`;
const travelArea = `Оренбургская область, ${travelDistance} от Оренбурга по согласованию`;
export const serviceAreas = [{ "@type": "City", name: "Оренбург" }, travelArea];
export const travelHref = "/animators#vyezd";
export const travelCost = "Стоимость дороги за город и в удалённые районы уточним по адресу до бронирования.";
