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
      <Service />
      <Projects />
      <Experiences />
      <About />
      <CertificationsAndDiplomas />
    </>
  );
};

export default App;
