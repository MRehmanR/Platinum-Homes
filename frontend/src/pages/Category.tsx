import { useParams } from "react-router-dom";
import Browse from "./Browse";
import { PropertyType, propertyTypes } from "@/data/properties";

const Category = () => {
  const { type } = useParams();
  const valid = propertyTypes.includes(type as PropertyType) ? (type as PropertyType) : undefined;
  return <Browse fixedType={valid}/>;
};
export default Category;
