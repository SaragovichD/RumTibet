import Choices from "choices.js";
import flatpickr from "flatpickr";
import { Russian } from "flatpickr/dist/l10n/ru.js";

import { Calendar } from "vanilla-calendar-pro";

export function formManager() {
  const form = document.querySelector("#form-tour");
  if (!form) return;

  const dateInput = form.querySelector("#date");
  const selects = form.querySelectorAll(".your-tour__select");

  // 1. Инициализация всех селектов через Choices.js
  selects.forEach((select) => {
    new Choices(select, {
      searchEnabled: false,
      shouldSort: false,
      itemSelectText: "",
      removeItemButton: false,
      placeholderValue: select.getAttribute("data-placeholder") || "Выберите вариант",
    });
  });

  // // 2. Инициализация календаря
  // if (dateInput) {
  //   flatpickr(dateInput, {
  //     mode: "range",
  //     dateFormat: "d.m.Y",
  //     locale: Russian,
  //     allowInput: false, // <--- ГЛАВНОЕ: запрещает печатать вручную
  //     // clickOpens: false,
  //   });
  // }

  const now = new Date();

  // Сегодня (для dateMin, если нужно запретить прошлое)
  const today = new Date(now);
  const todayStr = today.toISOString().split("T")[0];
  const yearAhead = new Date(now);
  yearAhead.setFullYear(yearAhead.getFullYear() + 1);
  const yearAheadStr = yearAhead.toISOString().split("T")[0];
  console.log("Min:", todayStr, "Max:", yearAheadStr);

  let isCalendarOpen = false; // ← флаг состояния

  const options = {
    selectionDatesMode: "multiple-ranged", // режим диапазона (начало и конец)
    inputMode: true, // говорим библиотеке, что работаем с инпутом
    dateMin: todayStr, // нельзя выбрать раньше сегодня
    dateMax: yearAheadStr, // нельзя выбрать позже чем через год

    onChangeToInput: function (self) {
      if (!self.context.inputElement) return;

      const dates = self.context.selectedDates;
      if (dates.length === 0) {
        self.context.inputElement.value = "";
        return;
      }

      // Функция форматирования YYYY-MM-DD → ДД.ММ.ГГГГ
      function formatDate(dateStr) {
        var parts = dateStr.split("-");
        return parts[2] + "." + parts[1] + "." + parts[0];
      }

      var result = "";
      if (dates.length === 1) {
        result = formatDate(dates[0]);
      } else if (dates.length >= 2) {
        // Берём первые две даты как начало и конец диапазона
        var start = formatDate(dates[0]);
        var end = formatDate(dates[1]);
        result = start + " — " + end;
      }

      self.context.inputElement.value = result;
    },

    onInit: (self) => {
      console.log(self);
      const input = self.context.inputElement;
    },

    onHide: (self) => {
      console.log(self);
    },
  };

  var calendar = new Calendar("#calendar", options);
  calendar.init();
}
