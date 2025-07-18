import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button.tsx";
import { Input } from "@/components/ui/Input.tsx";
import { showToast } from "@/components/ui/ToastNotification.tsx";
import type { ICooking } from "@/interfaces";
import { getFromLocalStorage, setDataToLocalStorage } from "@/lib/storage.ts";

type TableRowCreationCookingProps = {
  onAction(cuisson: ICooking): void;
  onCancel(): void;
};
export const TableRowCreationCooking = ({
  onAction,
  onCancel,
}: TableRowCreationCookingProps) => {
  const { t } = useTranslation();
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ICooking>({
    mode: "all",
  });

  const createCooking = (cuissonState: ICooking) => {
    const cookingList = getFromLocalStorage<ICooking[]>("cuissons") || [];
    const newCuisson: ICooking = {
      duration: cuissonState.duration,
      name: cuissonState.name.trim(),
      weight: cuissonState.weight,
    };
    setDataToLocalStorage<ICooking[]>("cuissons", [...cookingList, newCuisson]);
    onAction(newCuisson);
    showToast(
      t("messages_cooking_created", { name: cuissonState.name.trim() }),
      "success",
    );
  };
  return (
    <tr>
      <td className="p-1 sm:p-2">
        <Input
          error={!!errors.name}
          type="text"
          {...register("name", {
            required: t("cooking_form_validation_name_required"),
          })}
          aria-describedby={errors.name ? errors.name.message : undefined}
          aria-invalid={!!errors.name}
          className="w-full text-xs sm:text-sm"
          data-testid="input-name"
        />
      </td>
      <td className="p-1 sm:p-2">
        <Input
          aria-describedby={errors.weight ? errors.weight.message : undefined}
          aria-invalid={!!errors.weight}
          error={!!errors.weight}
          type="number"
          {...register("weight", {
            min: {
              message: t("cooking_form_validation_weight_positive"),
              value: 1,
            },
            required: t("cooking_form_validation_weight_required"),
            valueAsNumber: true,
          })}
          className="w-full text-xs sm:text-sm"
          data-testid="input-weight"
        />
      </td>
      <td className="p-1 sm:p-2">
        <Input
          aria-describedby={
            errors.duration ? errors.duration.message : undefined
          }
          aria-invalid={!!errors.duration}
          error={!!errors.duration}
          type="number"
          {...register("duration", {
            min: {
              message: t("cooking_form_validation_duration_positive"),
              value: 1,
            },
            required: t("cooking_form_validation_duration_required"),
            valueAsNumber: true,
          })}
          className="w-full text-xs sm:text-sm"
          data-testid="input-duration"
        />
      </td>
      <td className="p-1 sm:p-2">
        <div className="flex flex-col gap-1 sm:flex-row sm:gap-1">
          <Button
            className="w-full px-1 py-1 text-xs sm:w-auto sm:flex-1 sm:px-2 sm:py-1 sm:text-sm"
            data-testid="button-create"
            disabled={!isValid}
            onClick={handleSubmit(createCooking)}
            size="small"
          >
            {t("actions_add")}
          </Button>
          <Button
            className="w-full px-1 py-1 text-xs sm:w-auto sm:flex-1 sm:px-2 sm:py-1 sm:text-sm"
            data-testid="button-cancel"
            onClick={onCancel}
            size="small"
            variant="danger"
          >
            {t("actions_cancel")}
          </Button>
        </div>
      </td>
    </tr>
  );
};
