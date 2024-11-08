import { ICooking } from "@/interfaces";
import { getFromLocalStorage, setDataToLocalStorage } from "@/lib/storage.ts";
import { Button } from "@/components/ui/Button.tsx";
import { PlusIcon, XMarkIcon } from "@heroicons/react/16/solid";
import { Input } from "@/components/ui/Input.tsx";
import { useForm } from "react-hook-form";
import { showToast } from "@/components/ui/ToastNotification.tsx";

type TableRowCreationCookingProps = {
  onAction(cuisson: ICooking): void;
  onCancel(): void;
};
export const TableRowCreationCooking = ({
  onAction,
  onCancel,
}: TableRowCreationCookingProps) => {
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
      name: cuissonState.name.trim(),
      weight: cuissonState.weight,
      duration: cuissonState.duration,
    };
    setDataToLocalStorage<ICooking[]>("cuissons", [...cookingList, newCuisson]);
    onAction(newCuisson);
    showToast(
      `La cuisson '${cuissonState.name.trim()}' a été créée`,
      "success"
    );
  };
  return (
    <tr>
      <td>
        <Input
          type="text"
          error={!!errors.name}
          {...register("name", { required: "Name is required" })}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? errors.name.message : undefined}
          data-testid="input-name"
        />
      </td>
      <td>
        <Input
          type="text"
          aria-invalid={!!errors.weight}
          aria-describedby={errors.weight ? errors.weight.message : undefined}
          error={!!errors.weight}
          {...register("weight", { required: "weight is required" })}
          data-testid="input-weight"
        />
      </td>
      <td>
        <Input
          type="text"
          error={!!errors.duration}
          aria-invalid={!!errors.duration}
          aria-describedby={
            errors.duration ? errors.duration.message : undefined
          }
          {...register("duration", { required: true })}
          data-testid="input-duration"
        />
      </td>
      <td>
        <Button
          className="px-2.5 py-2.5"
          disabled={!isValid}
          onClick={handleSubmit(createCooking)}
          data-testid="button-create"
        >
          <PlusIcon className="size-4 text-white" />
        </Button>
        <Button
          className="ml-4 px-2.5 py-2.5"
          onClick={onCancel}
          variant="danger"
          data-testid="button-cancel"
        >
          <XMarkIcon className="size-4 text-white" />
        </Button>
      </td>
    </tr>
  );
};
