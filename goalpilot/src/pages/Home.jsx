import React from "react";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import DashboardPreview from "../components/DashboardPreview";
import Testimonials from "../components/Testimonials";
import FAQ from "../components/FAQ";
import Contact from "../components/Contact";
import Footer from "../components/Footer";

function Home() {
  return (
    <div className="home-page-wrapper">
      {/* 1. Navbar */}
      <Navbar />

      <main>
        {/* 2. Hero Section */}
        <Hero />

        {/* 3. Interactive Live Dashboard Simulator */}
        <DashboardPreview />

        {/* 4. Student Testimonials */}
        <Testimonials />

        {/* 5. Frequently Asked Questions */}
        <FAQ />

        {/* 6. Contact & Support */}
        <Contact />
      </main>

      {/* 7. Footer */}
      <Footer />
    </div>
  );
}

export default Home;