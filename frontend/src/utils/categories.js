import { GiFamilyHouse, GiWoodCabin } from "react-icons/gi";
import { MdBedroomParent, MdOutlinePool } from "react-icons/md";
import { SiHomeassistantcommunitystore } from "react-icons/si";
import { IoBedOutline } from "react-icons/io5";
import { FaTreeCity } from "react-icons/fa6";
import { BiBuildingHouse } from "react-icons/bi";

export const CATEGORIES = [
  { key: "villa", label: "Villa", Icon: GiFamilyHouse },
  { key: "farmhouse", label: "Farm House", Icon: FaTreeCity },
  { key: "poolhouse", label: "Pool House", Icon: MdOutlinePool },
  { key: "rooms", label: "Rooms", Icon: MdBedroomParent },
  { key: "flat", label: "Flat", Icon: BiBuildingHouse },
  { key: "pg", label: "PG", Icon: IoBedOutline },
  { key: "cabin", label: "Cabin", Icon: GiWoodCabin },
  { key: "shops", label: "Shops", Icon: SiHomeassistantcommunitystore },
];
