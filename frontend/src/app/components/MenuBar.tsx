import React, { useEffect, useState } from "react";
import { IconButton } from "./Icons";
import Slider from "./Slider";
import GlobalVariables from "@/logic/GlobalVariables";
import { RxDimensions } from "react-icons/rx";
import { FaTimes } from "react-icons/fa";
import { HiOutlineLightBulb } from "react-icons/hi";
import { MdSpeed } from "react-icons/md";
type MenuBarProps = {
  setIsSettingsOpen: (value: boolean) => void;
  isSettingsOpen: boolean;
};

const MenuBar: React.FC<MenuBarProps> = ({
  setIsSettingsOpen,
  isSettingsOpen,
}) => {
  const [maxCameraSpeed, setMaxCameraSpeed] = useState(0);
  const [cellDimensionsX, setCellDimensionsX] = useState(0);
  const [cellDimensionsY, setCellDimensionsY] = useState(0);
  const [cellDimensionsZ, setCellDimensionsZ] = useState(0);
  const [maxRayMarch, setMaxRayMarch] = useState(0);
  useEffect(() => {
    if (!GlobalVariables.isInitialized) return;
    setCellDimensionsX(GlobalVariables.cellDimensions[0]);
    setCellDimensionsY(GlobalVariables.cellDimensions[1]);
    setCellDimensionsZ(GlobalVariables.cellDimensions[2]);
    setMaxRayMarch(GlobalVariables.maxRayMarch);
    setMaxCameraSpeed(GlobalVariables.maxCameraSpeed);
  }, [GlobalVariables.isInitialized, GlobalVariables.isConfigurationChanged]);

  const handleCellDimensionsChangeX = (_: Event, value: number) => {
    GlobalVariables.cellDimensions[0] = value;

    GlobalVariables.maxCameraSpeed =
      (GlobalVariables.cellDimensions[0] + GlobalVariables.cellDimensions[2]) *
      0.4;
    GlobalVariables.gl.uniform3f(
      GlobalVariables.uniforms.cellDimensions!,
      value,
      GlobalVariables.cellDimensions[1],
      GlobalVariables.cellDimensions[2]
    );
    setCellDimensionsX(value);
  };

const handleCellDimensionsChangeY= (_: Event, value: number) => {
    GlobalVariables.cellDimensions[1] = value;
    GlobalVariables.maxCameraSpeed =
      (GlobalVariables.cellDimensions[0] + GlobalVariables.cellDimensions[2]) *
      0.4;

    GlobalVariables.gl.uniform3f(
      GlobalVariables.uniforms.cellDimensions!,
      GlobalVariables.cellDimensions[0],
      value,
      GlobalVariables.cellDimensions[2],
    );
    setCellDimensionsY(value);
  };

  const handleCellDimensionsChangeZ = (_: Event, value: number) => {
    GlobalVariables.cellDimensions[2] = value;
    GlobalVariables.maxCameraSpeed =
      (GlobalVariables.cellDimensions[0] + GlobalVariables.cellDimensions[2]) *
      0.4;

    GlobalVariables.gl.uniform3f(
      GlobalVariables.uniforms.cellDimensions!,
      GlobalVariables.cellDimensions[0],
      GlobalVariables.cellDimensions[1],
      value
    );
    setCellDimensionsZ(value);
  };

  const handleMaxRayMarch = (_: Event, value: number) => {
    GlobalVariables.maxRayMarch = value;
    GlobalVariables.gl.uniform1i(GlobalVariables.uniforms.maxRayMarch!, value);
    setMaxRayMarch(value);
  };

  const handleMaxCameraSpeed = (_: Event, value: number) => {
    GlobalVariables.maxCameraSpeed = value;
    setMaxCameraSpeed(value);
  };

  return (
    <div
      className={`bg-background ${
        isSettingsOpen ? "w-full lg:w-1/3" : "w-0"
      } h-screen absolute top-0 right-0 z-20 shadow-xl`}
      style={{
        overflowY: "scroll",
        transform: isSettingsOpen ? "translateX(0)" : "translateX(100%)",
        opacity: isSettingsOpen ? "1" : "0",
        transition: "all 0.1s",
      }}
    >
      <div className="relative ">
        <div className="pt-20 pl-15 pb-10 h-screen overflow-y-scroll">
          <div className="text-4xl text-foreground">Controls</div>
          <div className="absolute right-5 top-5">
            <IconButton
              Icon={FaTimes}
              handler={() => {
                setIsSettingsOpen(false);
              }}
            ></IconButton>
          </div>

          <div className="pt-6 flex flex-col gap-2">
            <Slider
              header="Cell Dimension-X"
              minimum={1}
              maximum={100}
              step={1}
              value={cellDimensionsX}
              handler={handleCellDimensionsChangeX}
              Icon={RxDimensions}
            />
            <Slider
              header="Cell Dimension-Y"
              minimum={1}
              maximum={100}
              step={1}
              value={cellDimensionsY}
              handler={handleCellDimensionsChangeY}
              Icon={RxDimensions}
            />
            <Slider
              header="Cell Dimension-Z"
              minimum={1}
              maximum={100}
              step={1}
              value={cellDimensionsZ}
              handler={handleCellDimensionsChangeZ}
              Icon={RxDimensions}
            />
            <Slider
              header="Max Ray March"
              minimum={1}
              maximum={100}
              step={1}
              value={maxRayMarch}
              handler={handleMaxRayMarch}
              Icon={HiOutlineLightBulb}
            />
            <Slider
              header="Auto Pilot speed"
              minimum={0}
              maximum={100}
              step={0.00001}
              value={maxCameraSpeed}
              handler={handleMaxCameraSpeed}
              Icon={MdSpeed}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuBar;
