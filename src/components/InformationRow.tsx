import { ICooking } from "@/interfaces";
import { useEffect, useState } from "react";
import { getFromLocalStorage, setDataToLocalStorage } from "@/lib/storage.ts";
import { Button } from "@/components/ui/Button.tsx";
import { CheckIcon, PencilSquareIcon, TrashIcon, XMarkIcon } from "@heroicons/react/16/solid";
import { Input } from "@/components/ui/Input.tsx";

type InformationRowProps = {
  cuisson: ICooking,
  onUpdate(): void
  index: number
  className?: string
}
export const InformationRow = ({ cuisson, index, onUpdate, className }: InformationRowProps) => {
  const [editableMode, setEditableMode] = useState(false);
  const [cuissonState, setCuissonState] = useState({
    name: "",
    weight: "",
    duration: ""
  });

  useEffect(() => {
    setCuissonState({
      name: cuisson.name,
      weight: cuisson.weight.toString(),
      duration: cuisson.duration?.toString()
    });
  }, [cuisson]);

  const updateRow = () => {
    const cookingList = getFromLocalStorage<ICooking[]>("cuissons") || [];
    cookingList[index] = {
      name: cuissonState.name,
      weight: parseFloat(cuissonState.weight),
      duration: parseFloat(cuissonState.duration)
    };
    setDataToLocalStorage<ICooking[]>("cuissons", cookingList);
    setEditableMode(!editableMode);
    onUpdate();
  };

  const deleteRow = (index: number) => {
    const cookingList = getFromLocalStorage<ICooking[]>("cuissons") || [];
    cookingList.splice(index, 1);
    setDataToLocalStorage<ICooking[]>("cuissons", cookingList);
    onUpdate();
  };

  return editableMode ? (<tr className={`${className}`}>
    <td className="w-[25%] py-0.25 pl-1">
      <Input
        value={cuissonState.name}
        error={!cuissonState.name}
        onChange={(event) => setCuissonState({
          ...cuissonState,
          name: event.target.value
        })} /></td>
    <td className="w-[25%] py-0.25"><Input type="number"
      value={cuissonState.weight}
      error={!cuissonState.weight}
      onChange={(event) => setCuissonState(
        { ...cuissonState, weight: event.target.value }
      )} /></td>
    <td className="w-[25%] py-0.25"><Input type="number"
      value={cuissonState.duration}
      error={!cuissonState.duration}
      onChange={(event) => setCuissonState(
        { ...cuissonState, duration: event.target.value }
      )} /></td>
    <td>
      <Button className="w-fit px-2.5 py-2.5"
        disabled={!cuissonState.name || !cuissonState.weight || !cuissonState.duration}
        onClick={updateRow}
      ><CheckIcon className="size-4 text-white" /></Button>
      <Button className="w-fit px-2.5 py-2.5 ml-4"
        variant="warning"
        onClick={() => {
          setEditableMode(!editableMode);
          onUpdate();
        }}><XMarkIcon className="size-4 text-white" /></Button>
    </td>
  </tr>) : (
    <tr className={`transition duration-300 ease-in-out hover:bg-gray-200 ${className}`}>
      <td className="w-[25%] p-4">{cuisson?.name}</td>
      <td className="w-[25%] p-4">{cuisson?.weight}</td>
      <td className="w-[25%] p-4">{cuisson?.duration}</td>
      <td>
        <Button className="px-2.5 py-2.5"
          onClick={() => setEditableMode(!editableMode)}
        ><PencilSquareIcon className="size-4 text-white" /></Button>
        <Button className="ml-4 px-2.5 py-2.5"
          onClick={() => deleteRow(index)}
          variant="danger"
        ><TrashIcon className="size-4 text-white" /></Button>
      </td>
    </tr>
  );
};
