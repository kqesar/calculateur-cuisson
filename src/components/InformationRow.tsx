import { ICooking } from "@/interfaces";
import { useEffect, useState } from "react";
import { getFromLocalStorage, setDataToLocalStorage } from "@/lib/storage.ts";
import { Button } from "@/components/ui/Button.tsx";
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
          className="w-[80px] sm:sm:w-full"
        />
      </td>
      <td className="w-[50px] sm:w-[25%] py-0.25">
        <Input
          type="number"
          min={1}
          {...register("weight", { required: "Weight is required", min: 1 })}
          error={!!errors.weight}
          className="w-[80px] sm:w-full"
        />
      </td>
      <td className="w-[50px] sm:w-[25%] py-0.25">
        <Input
          type="number"
          min={1}
          {...register("duration", {
            required: "Duration is required",
            min: 1,
          })}
          className="w-[80px] sm:w-full"
          error={!!errors.duration}
        />
      </td>
      <td>
        <Button
          className="block sm:inline-block w-full sm:w-fit mb-1 sm:mb-0"
          size="small"
          disabled={!isValid}
          onClick={handleSubmit(updateRow)}
        >
          Valider
        </Button>
        <Button
          className="block sm:inline-block ml-0 sm:ml-1"
          variant="warning"
          size="small"
          onClick={() => {
            setEditableMode(!editableMode);
            onUpdate();
          }}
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
      <td className="w-[50px] sm:w-[25%] p-2">{cuisson?.weight}</td>
      <td className="w-[50px] sm:w-[25%] p-2">{cuisson?.duration}</td>
      <td>
        <Button
          className="block sm:inline-block w-full sm:w-fit mb-1 sm:mb-0"
          size="small"
          onClick={() => setEditableMode(!editableMode)}
        >
          Modifier
        </Button>
        <Button
          className="block sm:inline-block ml-0 sm:ml-1"
          onClick={() => deleteRow(index)}
          variant="danger"
          size="small"
        >
          Supprimer
        </Button>
      </td>
    </tr>
  );
};
