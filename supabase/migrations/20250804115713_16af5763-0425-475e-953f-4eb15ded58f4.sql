-- Enable realtime for all relevant tables
ALTER TABLE patients REPLICA IDENTITY FULL;
ALTER TABLE appointments REPLICA IDENTITY FULL;
ALTER TABLE medical_records REPLICA IDENTITY FULL;
ALTER TABLE prescriptions REPLICA IDENTITY FULL;
ALTER TABLE lab_requests REPLICA IDENTITY FULL;
ALTER TABLE lab_results REPLICA IDENTITY FULL;
ALTER TABLE lab_communications REPLICA IDENTITY FULL;
ALTER TABLE notifications REPLICA IDENTITY FULL;

-- Add tables to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE patients;
ALTER PUBLICATION supabase_realtime ADD TABLE appointments;
ALTER PUBLICATION supabase_realtime ADD TABLE medical_records;
ALTER PUBLICATION supabase_realtime ADD TABLE prescriptions;
ALTER PUBLICATION supabase_realtime ADD TABLE lab_requests;
ALTER PUBLICATION supabase_realtime ADD TABLE lab_results;
ALTER PUBLICATION supabase_realtime ADD TABLE lab_communications;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;