import 'dotenv/config';
import { zetcomClient } from '../app/lib/zetcom/client';

async function testZetcomConnection() {
  try {
    console.log('🧪 Zetcom Connection Test');
    console.log('========================\n');

    // Step 1: Validate configuration
    console.log('1️⃣ Validating configuration...');
    const configValidation = zetcomClient.validateConfig();
    
    if (!configValidation.isValid) {
      console.log('❌ Configuration errors found:');
      configValidation.errors.forEach(error => console.log(`   - ${error}`));
      console.log('\n💡 Please check your .env file and ensure all required variables are set:');
      console.log('   ZETCOM_HOST=https://your-zetcom-instance.com');
      console.log('   ZETCOM_USERNAME=your_username');
      console.log('   ZETCOM_PASSWORD=your_password');
      console.log('   ZETCOM_APPLICATION=your_application_name');
      return;
    }
    
    console.log('✅ Configuration is valid\n');

    // Step 2: Test connection
    console.log('2️⃣ Testing connection...');
    const connectionResult = await zetcomClient.testConnection();
    
    if (connectionResult.success) {
      console.log('✅ Connection successful!');
      console.log('📊 Data received:', connectionResult.data);
    } else {
      console.log('❌ Connection failed:', connectionResult.message);
    }

  } catch (error) {
    console.error('💥 Unexpected error:', error);
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  testZetcomConnection()
    .then(() => {
      console.log('\n🎉 Test completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Test failed:', error);
      process.exit(1);
    });
}
