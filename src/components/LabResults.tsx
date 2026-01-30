import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Plus, TestTube, User, Calendar, AlertTriangle } from "lucide-react";

interface LabResultsProps {
  userProfile: any;
}

export const LabResults = ({ userProfile }: LabResultsProps) => {
  const [labResults, setLabResults] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedResult, setSelectedResult] = useState<any>(null);
  const [formData, setFormData] = useState({
    patient_id: "",
    test_name: "",
    test_date: "",
    lab_name: "",
    results: "",
    reference_ranges: "",
    status: "completed",
    notes: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchLabResults();
    fetchPatients();
  }, []);

  const fetchLabResults = async () => {
    try {
      const { data, error } = await supabase
        .from("lab_results")
        .select(`
          *,
          patients!lab_results_patient_id_fkey (first_name, last_name),
          profiles!lab_results_doctor_id_fkey (full_name)
        `)
        .order("test_date", { ascending: false });

      if (error) throw error;
      setLabResults(data || []);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch lab results",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const { data, error } = await supabase
        .from("patients")
        .select("id, first_name, last_name")
        .eq("is_active", true);

      if (error) throw error;
      setPatients(data || []);
    } catch (error) {
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const labData = {
        ...formData,
        doctor_id: userProfile.user_id,
        results: JSON.parse(formData.results || "{}"),
        reference_ranges: formData.reference_ranges ? JSON.parse(formData.reference_ranges) : null,
      };

      if (selectedResult) {
        const { error } = await supabase
          .from("lab_results")
          .update(labData)
          .eq("id", selectedResult.id);

        if (error) throw error;
        toast({ title: "Lab result updated successfully" });
      } else {
        const { error } = await supabase
          .from("lab_results")
          .insert([labData]);

        if (error) throw error;
        toast({ title: "Lab result created successfully" });
      }

      setIsDialogOpen(false);
      setSelectedResult(null);
      resetForm();
      fetchLabResults();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save lab result",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      patient_id: "",
      test_name: "",
      test_date: "",
      lab_name: "",
      results: "",
      reference_ranges: "",
      status: "completed",
      notes: "",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Lab Results</h1>
          <p className="text-gray-600">Manage patient laboratory test results</p>
        </div>
        {userProfile?.role === "doctor" && (
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setSelectedResult(null); }}>
                <Plus className="mr-2 h-4 w-4" />
                Add Lab Result
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {selectedResult ? "Edit Lab Result" : "Add New Lab Result"}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="patient_id">Patient</Label>
                    <Select value={formData.patient_id} onValueChange={(value) => setFormData({ ...formData, patient_id: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select patient" />
                      </SelectTrigger>
                      <SelectContent>
                        {patients.map((patient) => (
                          <SelectItem key={patient.id} value={patient.id}>
                            {patient.first_name} {patient.last_name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="test_name">Test Name</Label>
                    <Input
                      id="test_name"
                      value={formData.test_name}
                      onChange={(e) => setFormData({ ...formData, test_name: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="test_date">Test Date</Label>
                    <Input
                      id="test_date"
                      type="date"
                      value={formData.test_date}
                      onChange={(e) => setFormData({ ...formData, test_date: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="lab_name">Lab Name</Label>
                    <Input
                      id="lab_name"
                      value={formData.lab_name}
                      onChange={(e) => setFormData({ ...formData, lab_name: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="results">Results (JSON format)</Label>
                  <Textarea
                    id="results"
                    value={formData.results}
                    onChange={(e) => setFormData({ ...formData, results: e.target.value })}
                    placeholder='{"glucose": "95 mg/dL", "cholesterol": "180 mg/dL"}'
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={2}
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {selectedResult ? "Update" : "Create"} Lab Result
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="grid gap-6">
        {labResults.map((result) => (
          <Card key={result.id} className="border-l-4 border-l-blue-500 hover-scale">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg flex items-center space-x-2">
                    <TestTube className="h-5 w-5" />
                    <span>{result.test_name}</span>
                  </CardTitle>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mt-2">
                    <span>{result.patients?.first_name} {result.patients?.last_name}</span>
                    <span className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(result.test_date).toLocaleDateString()}
                    </span>
                    <span className="flex items-center">
                      <User className="h-4 w-4 mr-1" />
                      Dr. {result.profiles?.full_name}
                    </span>
                  </div>
                </div>
                <Badge className={result.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                  {result.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {result.lab_name && (
                  <div className="text-sm">
                    <span className="font-medium">Lab:</span> {result.lab_name}
                  </div>
                )}
                
                {result.results && (
                  <div>
                    <span className="text-sm font-medium">Results:</span>
                    <div className="mt-1 p-3 bg-gray-50 rounded text-sm">
                      {Object.entries(result.results).map(([key, value]: [string, any]) => (
                        <div key={key} className="flex justify-between">
                          <span className="capitalize">{key.replace('_', ' ')}:</span>
                          <span className="font-medium">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {result.abnormal_flags && result.abnormal_flags.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span className="text-sm font-medium text-red-600">Abnormal Values Detected</span>
                  </div>
                )}

                {result.notes && (
                  <div>
                    <span className="text-sm font-medium">Notes:</span>
                    <p className="text-sm text-gray-600 mt-1">{result.notes}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {labResults.length === 0 && !isLoading && (
        <div className="text-center py-8">
          <p className="text-gray-500">No lab results found</p>
        </div>
      )}
    </div>
  );
};