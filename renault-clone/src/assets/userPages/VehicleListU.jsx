import React, { useEffect, useState } from "react";
import VehicleCard from "./VehicleCardU";
import { api } from "@/lib/api";

const VehicleList = () => {
  const [vehicles, setVehicles] = useState([]);

  const fetchVehicles = async () => {
    try {
      const [carsResponse, adsResponse] = await Promise.all([
        api.get("/cars"),
        api.get("/ads"),
      ]);

      const cars = carsResponse.data;
      const ads = adsResponse.data;

      const vehiclesWithPrice = cars.map((car) => {
        const ad = ads.find((ad) => ad.carId === car.id);
        return {
          ...car,
          price: ad ? ad.price : "Cena nije dostupna",
        };
      });

      setVehicles(vehiclesWithPrice);
    } catch (error) {
      console.error("Greška prilikom učitavanja podataka:", error);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  if (!vehicles || vehicles.length === 0) {
    return (
      <div className="text-center text-gray-600 dark:text-gray-300">
        Trenutno nema dostupnih vozila.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
      {vehicles.map((vehicle) => (
        <VehicleCard
          key={vehicle.id}
          id={vehicle.id}
          name={vehicle.name}
          description={vehicle.description}
          price={vehicle.price}
          image={vehicle.image}
        />
      ))}
    </div>
  );
};

export default VehicleList;
