import "./style.css";
import { hotels } from "./data.js";

const app = document.querySelector("#app");
const bookingButton = document.querySelector("#booking-button");

function showHotels() {
  app.innerHTML = `
    <section class="hero">
      <h1>Найдите комнату на ночь</h1>
      <p>Три отеля. Девять вариантов. Простое бронирование.</p>
    </section>
    <section class="filter-box">
      <label>Город
        <select id="city-filter">
          <option value="">Все города</option>
          ${[...new Set(hotels.map((hotel) => hotel.city))].map((city) => `<option value="${city}">${city}</option>`).join("")}
        </select>
      </label>
      <label>Уровень отеля
        <select id="star-filter">
          <option value="">Все звезды</option>
          <option value="3">3 звезды</option>
          <option value="4">4 звезды</option>
          <option value="5">5 звезд</option>
        </select>
      </label>
    </section>
    <section class="hotel-grid">
      ${hotels.map((hotel) => `
        <article class="hotel-card">
          <div class="hotel-image" style="background:${hotel.color}">
            <span>${hotel.stars} звезд</span>
          </div>
          <div class="hotel-info">
            <h2>${hotel.name}</h2>
            <p>${hotel.city}</p>
            <button class="primary-button" data-hotel="${hotel.id}">Выбрать номер</button>
          </div>
        </article>
      `).join("")}
    </section>
  `;

  document.querySelectorAll("[data-hotel]").forEach((button) => {
    button.addEventListener("click", () => showRooms(button.dataset.hotel));
  });
  applyHotelFilters();
}

function applyHotelFilters() {
  const cityFilter = document.querySelector("#city-filter");
  const starFilter = document.querySelector("#star-filter");

  function filterHotels() {
    const cards = document.querySelectorAll(".hotel-card");
    cards.forEach((card, index) => {
      const hotel = hotels[index];
      const cityMatch = !cityFilter.value || hotel.city === cityFilter.value;
      const starMatch = !starFilter.value || hotel.stars === Number(starFilter.value);
      card.hidden = !(cityMatch && starMatch);
    });
  }

  cityFilter.addEventListener("change", filterHotels);
  starFilter.addEventListener("change", filterHotels);
}

function showRooms(hotelId) {
  const hotel = hotels.find((item) => item.id === hotelId);

  app.innerHTML = `
    <button class="back-button" id="back-button">Назад</button>
    <section class="rooms-page">
      <div>
        <p class="small-label">${hotel.city} · ${hotel.stars} звезд</p>
        <h1>${hotel.name}</h1>
      </div>
      <div class="room-grid">
        ${hotel.rooms.map((room) => `
          <article class="room-card">
            <h2>${room.name}</h2>
            <p>${room.stars} звезд · 1 ночь</p>
            <strong>${room.price.toLocaleString("ru-RU")} ₸</strong>
            <button class="primary-button" data-room="${room.id}">Забронировать</button>
          </article>
        `).join("")}
      </div>
    </section>
  `;

  document.querySelector("#back-button").addEventListener("click", showHotels);
  document.querySelectorAll("[data-room]").forEach((button) => {
    button.addEventListener("click", () => showForm(hotel, hotel.rooms.find((room) => room.id === button.dataset.room)));
  });
}

function showForm(hotel, room) {
  const today = new Date();
  const todayText = today.toISOString().slice(0, 10);
  app.innerHTML = `
    <button class="back-button" id="back-button">Назад к номерам</button>
    <section class="form-page">
      <form id="booking-form" class="booking-form">
        <h1>Оформление бронирования</h1>
        <p>${hotel.name} · ${room.name}</p>
        <label>Имя<input type="text" name="name" required /></label>
        <label>Телефон<input type="tel" name="phone" placeholder="+7 700 000 00 00" required /></label>
        <label>Дата заезда<input type="date" name="date" min="${todayText}" required /></label>
        <label>Гости<input type="number" name="guests" min="1" max="4" value="1" required /></label>
        <p id="form-error" class="error"></p>
        <button class="primary-button" type="submit">Подтвердить за ${room.price.toLocaleString("ru-RU")} ₸</button>
      </form>
    </section>
  `;

  document.querySelector("#back-button").addEventListener("click", () => showRooms(hotel.id));
  document.querySelector("#booking-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim();
    const date = form.elements.date.value;
    const guests = Number(form.elements.guests.value);
    const error = document.querySelector("#form-error");

    if (!name || !phone || !date) {
      error.textContent = "Заполните все поля.";
      return;
    }
    if (!/^\\+?[0-9 ()-]{10,18}$/.test(phone)) {
      error.textContent = "Введите корректный номер телефона.";
      return;
    }
    if (date < todayText) {
      error.textContent = "Дата заезда не может быть в прошлом.";
      return;
    }

    const bookings = getBookings();
    bookings.push({
      id: String(Date.now()),
      hotelName: hotel.name,
      roomName: room.name,
      price: room.price,
      name,
      phone,
      date,
      guests
    });
    localStorage.setItem("nightstay-bookings", JSON.stringify(bookings));
    showBookings();
  });
}

function getBookings() {
  try {
    return JSON.parse(localStorage.getItem("nightstay-bookings") || "[]");
  } catch {
    return [];
  }
}

function showBookings() {
  const bookings = getBookings();

  app.innerHTML = `
    <section class="bookings-page">
      <h1>Мои бронирования</h1>
      ${bookings.length ? `
        <div class="booking-list">
          ${bookings.map((booking) => `
            <article class="booking-card">
              <h2>${booking.hotelName}</h2>
              <p>${booking.roomName} · ${booking.guests} гост.</p>
              <p>Дата: ${booking.date}</p>
              <p>К оплате: ${booking.price.toLocaleString("ru-RU")} ₸</p>
              <button class="cancel-button" data-id="${booking.id}">Отменить бронирование</button>
            </article>
          `).join("")}
        </div>
      ` : `
        <p class="empty-text">У вас пока нет бронирований.</p>
      `}
    </section>
  `;

  document.querySelectorAll("[data-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const list = getBookings().filter((booking) => booking.id !== button.dataset.id);
      localStorage.setItem("nightstay-bookings", JSON.stringify(list));
      showBookings();
    });
  });
}

bookingButton.addEventListener("click", () => showBookings());
showHotels();
