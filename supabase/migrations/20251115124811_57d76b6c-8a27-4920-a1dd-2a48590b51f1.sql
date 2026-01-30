-- Update Monthly Plan from ₹3000 to ₹2000
UPDATE subscription_plans 
SET amount = 200000
WHERE id = '6183398c-f481-48f1-8306-463aac33f517' AND plan_type = 'monthly_3000';