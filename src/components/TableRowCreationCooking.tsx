import { ICooking } from "@/interfaces";
import { getFromLocalStorage, setDataToLocalStorage } from "@/lib/storage.ts";
import { Button } from "@/components/ui/Button.tsx";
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
          className="w-[80px] sm:sm:w-full"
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
          className="w-[80px] sm:sm:w-full"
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
          className="w-[80px] sm:sm:w-full"
        />
      </td>
      <td>
        <Button
          className="block sm:inline-block w-full sm:w-fit mb-1 sm:mb-0"
          disabled={!isValid}
          onClick={handleSubmit(createCooking)}
          data-testid="button-create"
          size="small"
        >
          Ajouter
        </Button>
        <Button
          className="block sm:inline-block ml-0 sm:ml-1"
          onClick={onCancel}
          variant="danger"
          data-testid="button-cancel"
          size="small"
        >
          Annuler
        </Button>
      </td>
    </tr>
  );
};
