# Quick setup script for Supabase environment variables
# Run this to create your .env file with proper structure

Write-Host "# Database Configuration for Supabase" | Out-File -FilePath ".env" -Encoding utf8
Write-Host "DATABASE_PROVIDER=`"supabase`"" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "# Supabase Direct Connection (for migrations)" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "DATABASE_URL=`"postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-ID].supabase.co:5432/postgres?schema=public`"" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "# Supabase Service Role Key (from dashboard)" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "SUPABASE_SERVICE_ROLE_KEY=`"[YOUR-SERVICE-ROLE-KEY]`"" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "# Supabase Project ID" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "SUPABASE_PROJECT_ID=`"[PROJECT-ID]`"" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "# JWT Configuration" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "JWT_SECRET=`"treasury-direct-ghana-super-secret-jwt-key-change-in-production-2024`"" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "JWT_EXPIRES_IN=`"15m`"" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "JWT_REFRESH_SECRET=`"treasury-direct-ghana-refresh-secret-key-change-in-production-2024`"" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "JWT_REFRESH_EXPIRES_IN=`"7d`"" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "# Application Configuration" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "NODE_ENV=`"development`"" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "PORT=`"3001`"" | Out-File -FilePath ".env" -Encoding utf8 -Append
Write-Host "FRONTEND_URL=`"http://localhost:3000`"" | Out-File -FilePath ".env" -Encoding utf8 -Append

Write-Host "✅ .env file created with template structure"
Write-Host "⚠️  Now you need to edit .env and replace the placeholder values:"
Write-Host ""
Write-Host "1. Replace [YOUR-PASSWORD] with your Supabase database password"
Write-Host "2. Replace [PROJECT-ID] with your actual Supabase project ID"
Write-Host "3. Replace [YOUR-SERVICE-ROLE-KEY] with your service role key from Supabase dashboard"
Write-Host ""
Write-Host "📝 Get these values from:"
Write-Host "   • Database URL: Supabase Dashboard → Settings → Database → Connection string"
Write-Host "   • Service Role Key: Supabase Dashboard → Settings → API → service_role"
Write-Host "   • Project ID: Your Supabase project URL (https://[PROJECT-ID].supabase.co)"
