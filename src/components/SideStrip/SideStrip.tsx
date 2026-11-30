import React from "react";
import "./SideStrip.css";
import { AstronautHeader } from "./SubComponents/AstronautHeader";
import { SidebarBrief } from "./SubComponents/SidebarBrief";
import { FooterInfo } from "./SubComponents/FooterInfo";

export const SideStrip: React.FC = () => (
  <aside className="console__sidebar">
    <AstronautHeader />

    <SidebarBrief />

    <FooterInfo />
  </aside>
);
