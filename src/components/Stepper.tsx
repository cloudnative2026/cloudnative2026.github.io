import { MinusIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

// Quantity control: − / number input / +. Typed values below 1 are ignored.
export default function Stepper({ value, max, label, disabled, minOne, onSet, onIncrement }: {
    value: number;
    max: number;
    label: string;
    disabled?: boolean;
    minOne?: boolean; // disable "−" at 1 instead of letting it remove the line
    onSet: (value: number) => void;
    onIncrement: () => void;
}) {
    return (
        <div className="inline-flex h-8 items-center rounded-lg border border-input bg-background dark:bg-input/30">
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Quitar uno"
                disabled={disabled || (minOne && value <= 1)} onClick={() => onSet(value - 1)}>
                <MinusIcon />
            </Button>
            <input type="number" aria-label={label} min="1" max={max} value={value} disabled={disabled}
                onChange={e => Number(e.target.value) >= 1 && onSet(Number(e.target.value))}
                className="w-10 bg-transparent text-center text-sm tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Agregar uno"
                disabled={disabled || value >= max} onClick={onIncrement}>
                <PlusIcon />
            </Button>
        </div>
    );
}
