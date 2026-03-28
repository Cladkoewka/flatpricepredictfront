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
    Минут_до_метро: 5,
    Регион: "Москва",
    Количество_комнат: 1,
    Площадь: 40,
    Жилая_площадь: 20,
    Площадь_кухни: 10,
    Этаж: 3,
    Количество_этажей_в_здании: 9,
    Ремонт: "Косметический"
  });

  const [region, setRegion] = useState("Москва");
  const [station, setStation] = useState(metroStationsByRegion[region][0]);
  const [price, setPrice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(true);

  // Проверка полей при каждом изменении
  useEffect(() => {
    const newErrors = {};
    if (!formData.Станция_метро) newErrors.Станция_метро = "Введите станцию метро";
    if (formData.Площадь < 5 || formData.Площадь > 1000)
      newErrors.Площадь = "Площадь должна быть от 5 до 1000 м²";
    if (formData.Количество_комнат < 0 || formData.Количество_комнат > 10)
      newErrors.Количество_комнат = "Количество комнат должно быть от 0 до 10 (0 = студия)";
    if (formData.Этаж <= 0 || formData.Этаж > formData.Количество_этажей_в_здании)
      newErrors.Этаж = "Этаж должен быть больше 0 и не превышать количество этажей";
    if (formData.Количество_этажей_в_здании <= 0 || formData.Количество_этажей_в_здании > 100)
      newErrors.Количество_этажей_в_здании = "Количество этажей должно быть от 1 до 100";
    if (formData.Минут_до_метро < 1 || formData.Минут_до_метро > 60)
      newErrors.Минут_до_метро = "Минут до метро должно быть от 1 до 60";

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
    setFormData({ ...formData, [name]: name === "Тип_квартиры" || name === "Ремонт" ? value : Number(value) });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!isValid) return;
    setLoading(true);
    try {
      const result = await predictPrice(formData);
      setPrice(result.predicted_price);
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  }

  return (
    <div className="container">
      <h1>Калькулятор недвижимости</h1>
      <form onSubmit={handleSubmit} className="form">
        {/* Регион */}
        <div className="form-group">
          <label>Регион:</label>
          <select value={region} onChange={handleRegionChange} className="custom-select">
            {Object.keys(metroStationsByRegion).map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        {/* Станция метро */}
        <div className="form-group">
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
          {errors.Станция_метро && <div className="error">{errors.Станция_метро}</div>}
        </div>

        {/* Тип квартиры */}
        <div className="form-group">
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

        {/* Тип ремонта */}
        <div className="form-group">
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

        {/* Числовые поля */}
        {["Площадь", "Количество_комнат", "Этаж", "Количество_этажей_в_здании", "Минут_до_метро"].map(field => (
          <div className="form-group" key={field}>
            <label>{field.replaceAll("_", " ")}:</label>
            <input
              type="number"
              name={field}
              value={formData[field]}
              onChange={handleChange}
              className={`custom-input ${errors[field] ? "invalid" : ""}`}
            />
            {errors[field] && <div className="error">{errors[field]}</div>}
          </div>
        ))}

        <button type="submit" className={`btn ${loading ? "loading" : ""}`} disabled={!isValid}>
          {loading ? "Расчет..." : "Рассчитать"}
        </button>
      </form>

      {price !== null && (
        <h2 className="price">Цена: {Math.round(price).toLocaleString()} ₽</h2>
      )}
    </div>
  );
}