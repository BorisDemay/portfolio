import React from "react";
import Service from "./components/Service";
import Projects from "./components/Projects";
import CertificationsAndDiplomas from "./components/CertificationsAndDiplomas";
import Hello from "./components/Hello";
import About from "./components/About";


const App: React.FC = () => {
  return (
    <>
      <Hello />
      <About />
      <Service />
      <Projects />
      <CertificationsAndDiplomas />
    </>
  );
};

export default App;
