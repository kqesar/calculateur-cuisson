import { Check, Edit2, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button.tsx";
import { Input } from "@/components/ui/Input.tsx";
import { showToast } from "@/components/ui/ToastNotification.tsx";
import type { ICooking } from "@/interfaces";
import { getFromLocalStorage, setDataToLocalStorage } from "@/lib/storage.ts";
import { STORAGE_KEYS } from "@/lib/storageKeys.ts";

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
  className = "",
}: InformationRowProps) => {
  const { t } = useTranslation();
  const [editableMode, setEditableMode] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ICooking>({
    defaultValues: {
      duration: cuisson?.duration || 0,
      name: cuisson?.name || "",
      weight: cuisson?.weight || 0,
    },
    mode: "onChange",
  });

  const updateRow = (cuissonState: ICooking) => {
    const cookingList =
      getFromLocalStorage<ICooking[]>(STORAGE_KEYS.COOKING_LIST) || [];
    cookingList[index] = {
      duration: cuissonState.duration,
      name: cuissonState.name.trim(),
      weight: cuissonState.weight,
    };
    setDataToLocalStorage<ICooking[]>(STORAGE_KEYS.COOKING_LIST, cookingList);
    setEditableMode(!editableMode);
    onUpdate();
    showToast(
      t("messages_cooking_updated", { name: cuissonState.name.trim() }),
      "success",
    );
  };

  const deleteRow = (index: number) => {
    const cookingList =
      getFromLocalStorage<ICooking[]>(STORAGE_KEYS.COOKING_LIST) || [];
    const cuissonItem = cookingList[index];
    if (!cuissonItem) return;

    cookingList.splice(index, 1);
    setDataToLocalStorage<ICooking[]>(STORAGE_KEYS.COOKING_LIST, cookingList);
    onUpdate();
    showToast(
      t("messages_cooking_deleted", { name: cuissonItem.name.trim() }),
      "success",
    );
  };

  return editableMode ? (
    <tr
      className={`bg-blue-50/60 border-b border-slate-200 transition-colors ${className}`}
    >
      <td className="px-4 py-2">
        <Input
          type="text"
          {...register("name", {
            required: t("cooking_form_validation_name_required"),
          })}
          className="w-full text-xs sm:text-sm bg-white border-slate-300 py-1 px-2.5 rounded-lg"
          data-testid={`edit-name-${index}`}
          error={!!errors.name}
        />
      </td>
      <td className="px-3 py-2">
        <Input
          min={1}
          type="number"
          {...register("weight", {
            min: 1,
            required: t("cooking_form_validation_weight_required"),
          })}
          className="w-full text-xs sm:text-sm bg-white border-slate-300 py-1 px-2 rounded-lg text-center"
          data-testid={`edit-weight-${index}`}
          error={!!errors.weight}
        />
      </td>
      <td className="px-3 py-2">
        <Input
          min={1}
          type="number"
          {...register("duration", {
            min: 1,
            required: t("cooking_form_validation_duration_required"),
          })}
          className="w-full text-xs sm:text-sm bg-white border-slate-300 py-1 px-2 rounded-lg text-center"
          data-testid={`edit-duration-${index}`}
          error={!!errors.duration}
        />
      </td>
      <td className="px-4 py-2">
        <div className="flex gap-1.5 justify-end">
          <Button
            className="px-2.5 py-1 text-xs inline-flex items-center gap-1 font-medium bg-blue-600 hover:bg-blue-500 text-white rounded-lg shadow-xs"
            data-testid={`validate-${index}`}
            disabled={!isValid}
            onClick={handleSubmit(updateRow)}
            size="small"
          >
            <Check aria-hidden="true" className="w-3.5 h-3.5" />
            {t("actions_validate")}
          </Button>
          <Button
            className="px-2.5 py-1 text-xs inline-flex items-center gap-1 font-medium bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg"
            data-testid={`cancel-edit-${index}`}
            onClick={() => {
              setEditableMode(!editableMode);
              onUpdate();
            }}
            size="small"
            variant="secondary"
          >
            <X aria-hidden="true" className="w-3.5 h-3.5" />
            {t("actions_cancel")}
          </Button>
        </div>
      </td>
    </tr>
  ) : (
    <tr
      className={`transition-colors hover:bg-slate-50/80 border-b border-slate-100 ${className}`}
    >
      <td className="px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 truncate">
        {cuisson?.name}
      </td>
      <td className="px-3 py-2.5 text-xs sm:text-sm font-medium text-slate-800 text-center">
        <span className="inline-block bg-slate-100 px-2.5 py-0.5 rounded-md text-slate-900 font-mono text-xs">
          {cuisson?.weight}
        </span>
      </td>
      <td className="px-3 py-2.5 text-xs sm:text-sm font-medium text-slate-800 text-center">
        <span className="inline-block bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-md font-mono font-semibold text-xs border border-blue-200/50">
          {cuisson?.duration}
        </span>
      </td>
      <td className="px-4 py-2.5">
        <div className="flex gap-1.5 justify-end">
          <Button
            className="px-2.5 py-1 text-xs inline-flex items-center gap-1 font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg border border-slate-200/80"
            data-testid={`edit-${index}`}
            onClick={() => setEditableMode(!editableMode)}
            size="small"
            variant="secondary"
          >
            <Edit2 aria-hidden="true" className="w-3.5 h-3.5 text-slate-600" />
            {t("actions_edit")}
          </Button>
          <Button
            className="px-2.5 py-1 text-xs inline-flex items-center gap-1 font-medium bg-rose-600 hover:bg-rose-500 text-white rounded-lg shadow-xs"
            data-testid={`delete-${index}`}
            onClick={() => deleteRow(index)}
            size="small"
            variant="danger"
          >
            <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
            {t("actions_delete")}
          </Button>
        </div>
      </td>
    </tr>
  );
};
