import { useState, useEffect } from "react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Check, ChevronsUpDown, Pill } from "lucide-react";
import { cn } from "@/lib/utils";
// Medicine interface for API integration
interface Medicine {
  id: string;
  name: string;
  genericName: string;
  company: string;
  category: string;
  strength: string[];
  dosageForm: string;
  indication: string;
  commonDosages: string[];
  commonFrequencies: string[];
}

interface MedicineAutocompleteProps {
  value: string;
  onChange: (medicine: Medicine | null) => void;
  onMedicineNameChange: (name: string) => void;
  placeholder?: string;
}

export const MedicineAutocomplete = ({ 
  value, 
  onChange, 
  onMedicineNameChange,
  placeholder = "Search medicine..." 
}: MedicineAutocompleteProps) => {
  const [open, setOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [selectedMedicine, setSelectedMedicine] = useState<Medicine | null>(null);

  useEffect(() => {
    if (searchValue.length > 1) {
      // For now, show empty results since we removed the local database
      // This should be connected to your medical store API
      setMedicines([]);
    } else {
      setMedicines([]);
    }
  }, [searchValue]);

  const handleSelect = (medicine: Medicine) => {
    setSelectedMedicine(medicine);
    setSearchValue(medicine.name);
    onMedicineNameChange(medicine.name);
    onChange(medicine);
    setOpen(false);
  };

  const handleInputChange = (inputValue: string) => {
    setSearchValue(inputValue);
    onMedicineNameChange(inputValue);
    if (!inputValue) {
      setSelectedMedicine(null);
      onChange(null);
    }
  };

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
          >
            {searchValue || placeholder}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput
              placeholder="Search medicines..."
              value={searchValue}
              onValueChange={handleInputChange}
            />
            <CommandList>
              <CommandEmpty>No medicine found.</CommandEmpty>
              {medicines.length > 0 && (
                <CommandGroup>
                  {medicines.map((medicine) => (
                    <CommandItem
                      key={medicine.id}
                      value={medicine.name}
                      onSelect={() => handleSelect(medicine)}
                      className="flex items-center space-x-2 p-3"
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          selectedMedicine?.id === medicine.id ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center space-x-2">
                          <Pill className="h-4 w-4 text-primary" />
                          <span className="font-medium">{medicine.name}</span>
                          <Badge variant="outline" className="text-xs">
                            {medicine.company}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {medicine.genericName} • {medicine.category}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Available: {medicine.strength.join(", ")}
                        </div>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {selectedMedicine && (
        <Card className="mt-2">
          <CardContent className="p-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-sm">{selectedMedicine.name}</h4>
                <Badge variant="secondary">{selectedMedicine.company}</Badge>
              </div>
              <div className="text-sm text-muted-foreground">
                <div><strong>Generic:</strong> {selectedMedicine.genericName}</div>
                <div><strong>Category:</strong> {selectedMedicine.category}</div>
                <div><strong>Available Strengths:</strong> {selectedMedicine.strength.join(", ")}</div>
                <div><strong>Indication:</strong> {selectedMedicine.indication}</div>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-medium">Common Dosages:</div>
                <div className="flex flex-wrap gap-1">
                  {selectedMedicine.commonDosages.map((dosage, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {dosage}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-1">
                <div className="text-xs font-medium">Common Frequencies:</div>
                <div className="flex flex-wrap gap-1">
                  {selectedMedicine.commonFrequencies.map((frequency, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {frequency}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};