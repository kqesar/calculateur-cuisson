import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button.tsx";
import { Input } from "@/components/ui/Input.tsx";
import { showToast } from "@/components/ui/ToastNotification.tsx";
import type { ICooking } from "@/interfaces";
import { getFromLocalStorage, setDataToLocalStorage } from "@/lib/storage.ts";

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
  }, [cuisson, setValue]);

  const updateRow = (cuissonState: ICooking) => {
    const cookingList = getFromLocalStorage<ICooking[]>("cuissons") || [];
    cookingList[index] = {
      duration: cuissonState.duration,
      name: cuissonState.name.trim(),
      weight: cuissonState.weight,
    };
    setDataToLocalStorage<ICooking[]>("cuissons", cookingList);
    setEditableMode(!editableMode);
    onUpdate();
    showToast(
      `La cuisson '${cuissonState.name.trim()}' a été mise à jour`,
      "success",
    );
  };

  const deleteRow = (index: number) => {
    const cookingList = getFromLocalStorage<ICooking[]>("cuissons") || [];
    const cuisson = cookingList[index];
    if (!cuisson) return;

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
          className="w-[80px] sm:sm:w-full"
          error={!!errors.name}
        />
      </td>
      <td className="w-[50px] py-0.25 sm:w-[25%]">
        <Input
          min={1}
          type="number"
          {...register("weight", { min: 1, required: "Weight is required" })}
          className="w-[80px] sm:w-full"
          error={!!errors.weight}
        />
      </td>
      <td className="w-[50px] py-0.25 sm:w-[25%]">
        <Input
          min={1}
          type="number"
          {...register("duration", {
            min: 1,
            required: "Duration is required",
          })}
          className="w-[80px] sm:w-full"
          error={!!errors.duration}
        />
      </td>
      <td>
        <Button
          className="mb-1 block w-full sm:mb-0 sm:inline-block sm:w-fit"
          disabled={!isValid}
          onClick={handleSubmit(updateRow)}
          size="small"
        >
          Valider
        </Button>
        <Button
          className="ml-0 block sm:ml-1 sm:inline-block"
          onClick={() => {
            setEditableMode(!editableMode);
            onUpdate();
          }}
          size="small"
          variant="warning"
        >
          Annuler
        </Button>
      </td>
    </tr>
  ) : (
    <tr
      className={`transition duration-300 ease-in-out hover:bg-gray-200 ${className}`}
    >
      <td className="w-[25%] p-2">{cuisson?.name}</td>
      <td className="w-[50px] p-2 sm:w-[25%]">{cuisson?.weight}</td>
      <td className="w-[50px] p-2 sm:w-[25%]">{cuisson?.duration}</td>
      <td>
        <Button
          className="mb-1 block w-full sm:mb-0 sm:inline-block sm:w-fit"
          onClick={() => setEditableMode(!editableMode)}
          size="small"
        >
          Modifier
        </Button>
        <Button
          className="ml-0 block sm:ml-1 sm:inline-block"
          onClick={() => deleteRow(index)}
          size="small"
          variant="danger"
        >
          Supprimer
        </Button>
      </td>
    </tr>
  );
};
