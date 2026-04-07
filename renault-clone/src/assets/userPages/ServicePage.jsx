import React from "react";
import Section from "@/assets/components/Section";

const ServicesPage = () => {
  return (
    <div className="bg-white dark:bg-gray-900 min-h-screen">
      <div className="container mx-auto py-12 px-4 text-gray-900 dark:text-white space-y-12">
        <h1 className="text-4xl font-bold text-center mb-12">Naše usluge</h1>

        <Section
          title="Održavanje i servis"
          content="Redovno održavanje vašeg Renault vozila garantuje bezbednost i pouzdanost. Naš stručni tim koristi originalne delove i savremenu dijagnostiku."
          image="/slike/service.jpg"
        />

        <Section
          title="Rentiranje vozila"
          content="Pružamo mogućnost rentiranja najnovijih Renault modela sa fleksibilnim planovima – dnevno, nedeljno ili mesečno."
          image="/slike/rent.jpg"
          reverse
        />

        <Section
          title="Asistencija na putu"
          content="24/7 pomoć na putu za sve naše korisnike – u slučaju kvara ili nezgode, tu smo da vam obezbedimo nastavak putovanja."
          image="/slike/road-assist.jpg"
        />
      </div>
    </div>
  );
};

export default ServicesPage;
