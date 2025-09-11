-- This script updates the handle_new_user function to populate
-- the profile with data provided during signup.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Insert a new profile record, extracting full_name and company_id
  -- from the metadata passed during the signup process.
  INSERT INTO public.profiles (id, full_name, company_id)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    (new.raw_user_meta_data->>'company_id')::uuid
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
