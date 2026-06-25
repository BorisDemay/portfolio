import React from "react";
import Service from "./components/Service";
import Projects from "./components/Projects";
import CertificationsAndDiplomas from "./components/CertificationsAndDiplomas";
import Hello from "./components/Hello";
import About from "./components/About";
import Experiences from "./components/Experiences";


const App: React.FC = () => {
  return (
    <>
      <Hello />
      <About />
      <Experiences />
      <Service />
      <Projects />
      <CertificationsAndDiplomas />
    </>
  );
};

export default App;
