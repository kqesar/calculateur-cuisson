import { Plus, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button.tsx";
import { Input } from "@/components/ui/Input.tsx";
import { showToast } from "@/components/ui/ToastNotification.tsx";
import type { ICooking } from "@/interfaces";
import { getFromLocalStorage, setDataToLocalStorage } from "@/lib/storage.ts";
import { STORAGE_KEYS } from "@/lib/storageKeys.ts";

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
    const cookingList =
      getFromLocalStorage<ICooking[]>(STORAGE_KEYS.COOKING_LIST) || [];
    const newCuisson: ICooking = {
      duration: cuissonState.duration,
      name: cuissonState.name.trim(),
      weight: cuissonState.weight,
    };
    setDataToLocalStorage<ICooking[]>(STORAGE_KEYS.COOKING_LIST, [
      ...cookingList,
      newCuisson,
    ]);
    onAction(newCuisson);
    showToast(
      t("messages_cooking_created", { name: cuissonState.name.trim() }),
      "success",
    );
  };
  return (
    <tr className="bg-emerald-50/40 border-b border-emerald-100">
      <td className="px-4 py-2">
        <Input
          error={!!errors.name}
          type="text"
          {...register("name", {
            required: t("cooking_form_validation_name_required"),
          })}
          aria-describedby={errors.name ? errors.name.message : undefined}
          aria-invalid={!!errors.name}
          className="w-full text-xs sm:text-sm bg-white border-slate-300 py-1 px-2.5 rounded-lg placeholder:text-slate-400"
          data-testid="input-name"
          placeholder="Ex: Poulet rôti"
        />
      </td>
      <td className="px-3 py-2">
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
          className="w-full text-xs sm:text-sm bg-white border-slate-300 py-1 px-2 rounded-lg text-center"
          data-testid="input-weight"
          placeholder="500"
        />
      </td>
      <td className="px-3 py-2">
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
          className="w-full text-xs sm:text-sm bg-white border-slate-300 py-1 px-2 rounded-lg text-center"
          data-testid="input-duration"
          placeholder="30"
        />
      </td>
      <td className="px-4 py-2">
        <div className="flex gap-1.5 justify-end">
          <Button
            className="px-2.5 py-1 text-xs inline-flex items-center gap-1 font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg shadow-xs"
            data-testid="button-create"
            disabled={!isValid}
            onClick={handleSubmit(createCooking)}
            size="small"
          >
            <Plus aria-hidden="true" className="w-3.5 h-3.5" />
            {t("actions_add")}
          </Button>
          <Button
            className="px-2.5 py-1 text-xs inline-flex items-center gap-1 font-medium bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg"
            data-testid="button-cancel"
            onClick={onCancel}
            size="small"
            variant="secondary"
          >
            <X aria-hidden="true" className="w-3.5 h-3.5" />
            {t("actions_cancel")}
          </Button>
        </div>
      </td>
    </tr>
  );
};
