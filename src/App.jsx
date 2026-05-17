import { useState, useEffect } from "react";
import { predictPrice } from "./api";
import "./App.css";
import { metroStationsByRegion } from "./metroStations";

const apartmentTypes = ["Вторичка", "Новостройка"];
const repairs = ["Косметический", "Евроремонт", "Без ремонта", "Дизайнерский"];

export default function App() {
  const [formData, setFormData] = useState({
    Тип_квартиры: "Вторичка",
    Станция_метро: metroStationsByRegion["Москва"][0],
    Минут_до_метро: "5",
    Регион: "Москва",
    Количество_комнат: "1",
    Площадь: "40",
    Жилая_площадь: "20",
    Площадь_кухни: "10",
    Этаж: "3",
    Количество_этажей_в_здании: "9",
    Ремонт: "Косметический"
  });

  const [region, setRegion] = useState("Москва");
  const [station, setStation] = useState(metroStationsByRegion[region][0]);
  const [price, setPrice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(true);

  // Валидация
  useEffect(() => {
    const newErrors = {};
    const numericData = {
      Минут_до_метро: Number(formData.Минут_до_метро),
      Площадь: Number(formData.Площадь),
      Жилая_площадь: Number(formData.Жилая_площадь),
      Площадь_кухни: Number(formData.Площадь_кухни),
      Этаж: Number(formData.Этаж),
      Количество_этажей_в_здании: Number(formData.Количество_этажей_в_здании),
      Количество_комнат: Number(formData.Количество_комнат)
    };

    // Станция метро
    if (!formData.Станция_метро) {
      newErrors.Станция_метро = "Введите станцию метро";
    } else if (!metroStationsByRegion[formData.Регион].includes(formData.Станция_метро)) {
      newErrors.Станция_метро = "Выберите станцию из списка";
    }

    if (numericData.Площадь < 5 || numericData.Площадь > 1000)
      newErrors.Площадь = "Значения от 5 до 1000";
    if (numericData.Количество_комнат < 0 || numericData.Количество_комнат > 10)
      newErrors.Количество_комнат = "Значения от 0 до 10";
    if (numericData.Этаж <= 0 || numericData.Этаж > numericData.Количество_этажей_в_здании)
      newErrors.Этаж = "Значения от 1, меньше кол-ва этажей";
    if (numericData.Количество_этажей_в_здании <= 0 || numericData.Количество_этажей_в_здании > 100)
      newErrors.Количество_этажей_в_здании = "Значения от 1 до 100";
    if (numericData.Минут_до_метро < 1 || numericData.Минут_до_метро > 60)
      newErrors.Минут_до_метро = "Значения от 1 до 60";

    setErrors(newErrors);
    setIsValid(Object.keys(newErrors).length === 0);
  }, [formData]);

  function handleRegionChange(e) {
    const newRegion = e.target.value;
    setRegion(newRegion);
    const firstStation = metroStationsByRegion[newRegion][0] || "";
    setStation(firstStation);
    setFormData({ ...formData, Регион: newRegion, Станция_метро: firstStation });
  }

  function handleStationChange(e) {
    const newStation = e.target.value;
    setStation(newStation);
    setFormData({ ...formData, Станция_метро: newStation });
  }

  function handleChange(e) {
    const { name, value } = e.target;

    if (name === "Тип_квартиры" || name === "Ремонт") {
      setFormData({ ...formData, [name]: value });
    } else {
      // Числовое поле: убираем ведущие нули
      const cleanValue = value.replace(/^0+(?=\d)/, "");
      setFormData({ ...formData, [name]: cleanValue });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!isValid) return;

    // Преобразуем в числа для API
    const numericData = {
      ...formData,
      Минут_до_метро: Number(formData.Минут_до_метро),
      Площадь: Number(formData.Площадь),
      Жилая_площадь: Number(formData.Жилая_площадь),
      Площадь_кухни: Number(formData.Площадь_кухни),
      Этаж: Number(formData.Этаж),
      Количество_этажей_в_здании: Number(formData.Количество_этажей_в_здании),
      Количество_комнат: Number(formData.Количество_комнат)
    };

    setLoading(true);
    try {
      const result = await predictPrice(numericData);
      setPrice(result.predicted_price);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  }

  return (
    <div className="container">
      <h1 style={{color: "rgb(118, 142, 183)"}}>Калькулятор недвижимости</h1>
      <form onSubmit={handleSubmit} className="form">
        {/* 🔹 Строка 1: Регион + Метро + Минуты */}
        <div className="form-row">
          <div className="form-group col-4">
            <label>Регион:</label>
            <select value={region} onChange={handleRegionChange} className="custom-select">
              {Object.keys(metroStationsByRegion).map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div className="form-group col-5">
            <label>Станция метро:</label>
            <input
              type="text"
              value={station}
              onChange={handleStationChange}
              list="stations"
              className={`custom-input ${errors.Станция_метро ? "invalid" : ""}`}
              placeholder="Начните вводить станцию..."
            />
            <datalist id="stations">
              {metroStationsByRegion[region].map(s => (
                <option key={s} value={s} />
              ))}
            </datalist>
            <div className="error">{errors.Станция_метро || "\u00A0"}</div>
          </div>

          <div className="form-group col-3">
            <label>Минут до метро:</label>
            <input
              type="number"
              name="Минут_до_метро"
              value={formData.Минут_до_метро}
              onChange={handleChange}
              className={`custom-input ${errors.Минут_до_метро ? "invalid" : ""}`}
            />
            <div className="error">{errors.Минут_до_метро || "\u00A0"}</div>
          </div>
        </div>

        {/* 🔹 Строка 2: Тип квартиры + Ремонт */}
        <div className="form-row">
          <div className="form-group col-6">
            <label>Тип квартиры:</label>
            <select
              name="Тип_квартиры"
              value={formData.Тип_квартиры}
              onChange={handleChange}
              className="custom-select"
            >
              {apartmentTypes.map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="form-group col-6">
            <label>Тип ремонта:</label>
            <select
              name="Ремонт"
              value={formData.Ремонт}
              onChange={handleChange}
              className="custom-select"
            >
              {repairs.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>

        {/* 🔹 Строка 3: Этажность + Комнаты */}
        <div className="form-row">
          <div className="form-group col-4">
            <label>Этаж:</label>
            <input
              type="number"
              name="Этаж"
              value={formData.Этаж}
              onChange={handleChange}
              className={`custom-input ${errors.Этаж ? "invalid" : ""}`}
            />
            <div className="error">{errors.Этаж || "\u00A0"}</div>
          </div>

          <div className="form-group col-4">
            <label>Этажей в здании:</label>
            <input
              type="number"
              name="Количество_этажей_в_здании"
              value={formData.Количество_этажей_в_здании}
              onChange={handleChange}
              className={`custom-input ${errors.Количество_этажей_в_здании ? "invalid" : ""}`}
            />
            <div className="error">{errors.Количество_этажей_в_здании || "\u00A0"}</div>
          </div>

          <div className="form-group col-4">
            <label>Комнат:</label>
            <input
              type="number"
              name="Количество_комнат"
              value={formData.Количество_комнат}
              onChange={handleChange}
              className={`custom-input ${errors.Количество_комнат ? "invalid" : ""}`}
            />
            <div className="error">{errors.Количество_комнат || "\u00A0"}</div>
          </div>
        </div>

        {/* 🔹 Строка 4: Площади */}
        <div className="form-row secondary-row">
          <div className="form-group col-6">
            <label>Площадь (м²):</label>
            <input
              type="number"
              name="Площадь"
              value={formData.Площадь}
              onChange={handleChange}
              className={`custom-input ${errors.Площадь ? "invalid" : ""}`}
            />
            <div className="error">{errors.Площадь || "\u00A0"}</div>
          </div>

          <div className="form-group col-3">
            <label>Жилая площадь (м²):</label>
            <input
              type="number"
              name="Жилая_площадь"
              value={formData.Жилая_площадь}
              onChange={handleChange}
              className="custom-input"
            />
            <div className="error">&nbsp;</div>
          </div>

          <div className="form-group col-3">
            <label>Площадь кухни (м²):</label>
            <input
              type="number"
              name="Площадь_кухни"
              value={formData.Площадь_кухни}
              onChange={handleChange}
              className="custom-input"
            />
            <div className="error">&nbsp;</div>
          </div>
        </div>

        <button type="submit" className={`btn ${loading ? "loading" : ""}`} disabled={!isValid}>
          {loading ? "Расчет..." : "🔍 Рассчитать стоимость"}
        </button>
      </form>

      {price !== null && (
        <div className="price">
          <h2 style={{color: "rgb(118, 142, 183)"}}>Рекомендуемая цена: {Math.round(price).toLocaleString()} ₽</h2>
          <p style={{ fontSize: "14px", color: "rgb(118, 142, 183)", marginTop: "6px" }}>
            Диапазон: {(Math.round(price) - 2500000).toLocaleString()} ₽ – {(Math.round(price) + 2500000).toLocaleString()} ₽
          </p>
        </div>
      )}  
    </div>
  );
}