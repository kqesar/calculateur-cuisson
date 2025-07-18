import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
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
  const { t } = useTranslation();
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
      t("messages_cooking_updated", { name: cuissonState.name.trim() }),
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
    showToast(
      t("messages_cooking_deleted", { name: cuisson.name.trim() }),
      "success",
    );
  };

  return editableMode ? (
    <tr className={`${className}`}>
      <td className="w-[25%] py-0.25 pl-1">
        <Input
          type="text"
          {...register("name", {
            required: t("cooking_form_validation_name_required"),
          })}
          className="w-[80px] sm:sm:w-full"
          data-testid={`edit-name-${index}`}
          error={!!errors.name}
        />
      </td>
      <td className="w-[50px] py-0.25 sm:w-[25%]">
        <Input
          min={1}
          type="number"
          {...register("weight", {
            min: 1,
            required: t("cooking_form_validation_weight_required"),
          })}
          className="w-[80px] sm:w-full"
          data-testid={`edit-weight-${index}`}
          error={!!errors.weight}
        />
      </td>
      <td className="w-[50px] py-0.25 sm:w-[25%]">
        <Input
          min={1}
          type="number"
          {...register("duration", {
            min: 1,
            required: t("cooking_form_validation_duration_required"),
          })}
          className="w-[80px] sm:w-full"
          data-testid={`edit-duration-${index}`}
          error={!!errors.duration}
        />
      </td>
      <td>
        <div className="flex flex-col gap-2 sm:flex-row sm:gap-1">
          <Button
            className="w-full sm:w-auto sm:flex-1"
            data-testid={`validate-${index}`}
            disabled={!isValid}
            onClick={handleSubmit(updateRow)}
            size="small"
          >
            {t("actions_validate")}
          </Button>
          <Button
            className="w-full sm:w-auto sm:flex-1"
            data-testid={`cancel-edit-${index}`}
            onClick={() => {
              setEditableMode(!editableMode);
              onUpdate();
            }}
            size="small"
            variant="warning"
          >
            {t("actions_cancel")}
          </Button>
        </div>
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
        <div className="flex flex-col gap-2 sm:flex-row sm:gap-1">
          <Button
            className="w-full sm:w-auto sm:flex-1"
            data-testid={`edit-${index}`}
            onClick={() => setEditableMode(!editableMode)}
            size="small"
          >
            {t("actions_edit")}
          </Button>
          <Button
            className="w-full sm:w-auto sm:flex-1"
            data-testid={`delete-${index}`}
            onClick={() => deleteRow(index)}
            size="small"
            variant="danger"
          >
            {t("actions_delete")}
          </Button>
        </div>
      </td>
    </tr>
  );
};
