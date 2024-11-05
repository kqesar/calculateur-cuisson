import { useState } from "react";
import { ICooking } from "@/interfaces";
import { getFromLocalStorage, setDataToLocalStorage } from "@/lib/storage.ts";
import { Button } from "@/components/ui/Button.tsx";
import { PlusIcon, XMarkIcon } from "@heroicons/react/16/solid";
import { Input } from "@/components/ui/Input.tsx";

type TableRowCreationCookingProps = {
  onAction(cuisson: ICooking): void
  onCancel(): void
}
export const TableRowCreationCooking = ({onAction, onCancel}:TableRowCreationCookingProps) => {
  const [cuissonState, setCuissonState] = useState({
    name: '',
    weight: '',
    duration: ''
  })
  return (
    <tr>
      <td><Input type="text"
        value={cuissonState.name}
        onChange={(event) => setCuissonState({
          ...cuissonState,
          name: event.target.value
        })}/> </td>
      <td><Input type="text"
        value={cuissonState.weight}
        onChange={(event) => setCuissonState(
          {...cuissonState, weight: event.target.value}
        )}/></td>
      <td><Input type="text"
        value={cuissonState.duration}
        onChange={(event) => setCuissonState(
          {...cuissonState, duration: event.target.value}
        )}/></td>
      <td>
        <Button className="px-2.5 py-2.5"
          disabled={!cuissonState.name || !cuissonState.weight || !cuissonState.duration}
          onClick={() => {
            const cookingList = getFromLocalStorage<ICooking[]>("cuissons") || []
            const newCuisson: ICooking = {
              name: cuissonState.name,
              weight: parseFloat(cuissonState.weight),
              duration: parseFloat(cuissonState.duration)
            };
            setDataToLocalStorage<ICooking[]>("cuissons", [...cookingList, newCuisson])
            onAction(newCuisson);
          }}
        >
          <PlusIcon className="size-4 text-white"/>
        </Button>
        <Button className="ml-4 px-2.5 py-2.5"
          onClick={onCancel}
          variant="danger">
          <XMarkIcon className="size-4 text-white"/>
        </Button>
      </td>
    </tr>
  )
}
