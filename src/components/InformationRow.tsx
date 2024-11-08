import { ICooking } from "@/interfaces";
import { useEffect, useState } from "react";
import { getFromLocalStorage, setDataToLocalStorage } from "@/lib/storage.ts";
import { Button } from "@/components/ui/Button.tsx";
import {
  CheckIcon,
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon,
} from "@heroicons/react/16/solid";
import { Input } from "@/components/ui/Input.tsx";
import { useForm } from "react-hook-form";
import { showToast } from "@/components/ui/ToastNotification.tsx";

type InformationRowProps = {
  cuisson: ICooking;
  onUpdate(): void;
  index: number;
  className?: string;
};
export const InformationRow = ({
  cuisson,
  index,
  onUpdate,
  className,
}: InformationRowProps) => {
  const [editableMode, setEditableMode] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isValid },
  } = useForm<ICooking>({
    mode: "all",
  });

  useEffect(() => {
    setValue("name", cuisson.name);
    setValue("weight", cuisson.weight);
    setValue("duration", cuisson.duration);
  }, [cuisson]);

  const updateRow = (cuissonState: ICooking) => {
    const cookingList = getFromLocalStorage<ICooking[]>("cuissons") || [];
    cookingList[index] = {
      name: cuissonState.name.trim(),
      weight: cuissonState.weight,
      duration: cuissonState.duration,
    };
    setDataToLocalStorage<ICooking[]>("cuissons", cookingList);
    setEditableMode(!editableMode);
    onUpdate();
    showToast(
      `La cuisson '${cuissonState.name.trim()}' a été mise à jour`,
      "success"
    );
  };

  const deleteRow = (index: number) => {
    const cookingList = getFromLocalStorage<ICooking[]>("cuissons") || [];
    const cuisson = cookingList[index];
    cookingList.splice(index, 1);
    setDataToLocalStorage<ICooking[]>("cuissons", cookingList);
    onUpdate();
    showToast(`La cuisson '${cuisson.name.trim()}' a été supprimée`, "success");
  };

  return editableMode ? (
    <tr className={`${className}`}>
      <td className="w-[25%] py-0.25 pl-1">
        <Input
          type="text"
          {...register("name", { required: "Name is required" })}
          error={!!errors.name}
        />
      </td>
      <td className="w-[25%] py-0.25">
        <Input
          type="number"
          min={1}
          {...register("weight", { required: "Weight is required", min: 1 })}
          error={!!errors.weight}
        />
      </td>
      <td className="w-[25%] py-0.25">
        <Input
          type="number"
          min={1}
          {...register("duration", {
            required: "Duration is required",
            min: 1,
          })}
          error={!!errors.duration}
        />
      </td>
      <td>
        <Button
          className="w-fit px-2.5 py-2.5"
          disabled={!isValid}
          onClick={handleSubmit(updateRow)}
        >
          <CheckIcon className="size-4 text-white" />
        </Button>
        <Button
          className="w-fit px-2.5 py-2.5 ml-4"
          variant="warning"
          onClick={() => {
            setEditableMode(!editableMode);
            onUpdate();
          }}
        >
          <XMarkIcon className="size-4 text-white" />
        </Button>
      </td>
    </tr>
  ) : (
    <tr
      className={`transition duration-300 ease-in-out hover:bg-gray-200 ${className}`}
    >
      <td className="w-[25%] p-4">{cuisson?.name}</td>
      <td className="w-[25%] p-4">{cuisson?.weight}</td>
      <td className="w-[25%] p-4">{cuisson?.duration}</td>
      <td>
        <Button
          className="px-2.5 py-2.5"
          onClick={() => setEditableMode(!editableMode)}
        >
          <PencilSquareIcon className="size-4 text-white" />
        </Button>
        <Button
          className="ml-4 px-2.5 py-2.5"
          onClick={() => deleteRow(index)}
          variant="danger"
        >
          <TrashIcon className="size-4 text-white" />
        </Button>
      </td>
    </tr>
  );
};
