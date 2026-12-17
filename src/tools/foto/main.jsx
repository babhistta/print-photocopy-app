// Cetak Foto.
import "../../shared/fonts.js";
import "../photo/photo.css";
import { mount } from "../../shared/mount.jsx";
import PhotoTool from "../photo/PhotoTool.jsx";
import { fotoTool } from "./tool.jsx";

mount(PhotoTool, { tool: fotoTool });
