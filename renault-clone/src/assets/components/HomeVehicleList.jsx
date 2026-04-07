import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

export default function HomeVehicleList() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setErr(null);

    axios
      .get("/api/cars", { params: { page: 1, limit: 12, sort: "-createdAt" } })
      .then(({ data }) => {
        if (!mounted) return;
        setCars(data?.items || []);
      })
      .catch((e) => {
        if (!mounted) return;
        console.error("Greška prilikom učitavanja vozila:", e);
        setErr(
          e?.response?.data?.error ||
            e?.message ||
            "Došlo je do greške prilikom učitavanja vozila."
        );
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <p>Učitavanje…</p>;
  if (err) return <p style={{ color: "crimson" }}>{String(err)}</p>;
  if (!cars.length) return <p>Nema vozila.</p>;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
        gap: 12,
      }}
    >
      {cars.map((car) => (
        <Link
          key={car._id}
          to={`/cars/${car._id}`}
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <div style={{ border: "1px solid #eee", borderRadius: 8, padding: 12 }}>
            <div
              style={{
                height: 120,
                background: "#f5f5f5",
                marginBottom: 8,
                borderRadius: 6,
                overflow: "hidden",
              }}
            >
              <img
                src={car.images?.[0] || "https://via.placeholder.com/400x200?text=Renault"}
                alt=""
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div>
              <strong>
                {car.brand} {car.model}
              </strong>
              <div style={{ opacity: 0.7 }}>
                {car.year} • {car.fuelType} • {car.transmission}
              </div>
              <div style={{ marginTop: 6, fontWeight: 600 }}>
                {new Intl.NumberFormat("sr-RS", {
                  style: "currency",
                  currency: "EUR",
                }).format(car.price)}
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
