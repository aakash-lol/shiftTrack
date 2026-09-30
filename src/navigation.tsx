import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from './auth/AuthContext';
import { LoadingView } from './components/StateViews';
import CreateShiftScreen from './screens/CreateShiftScreen';
import LoginScreen from './screens/LoginScreen';
import ShiftsScreen from './screens/ShiftsScreen';
import { colors } from './theme';

export type RootStackParamList = {
  Login: undefined;
  Shifts: undefined;
  CreateShift: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { status } = useAuth();
  if (status === 'loading') return <LoadingView />;

  return (
    <Stack.Navigator screenOptions={{ contentStyle: { backgroundColor: colors.bg } }}>
      {status === 'signedIn' ? (
        <>
          <Stack.Screen name="Shifts" component={ShiftsScreen} options={{ title: 'ShiftTrack' }} />
          <Stack.Screen
            name="CreateShift"
            component={CreateShiftScreen}
            options={{ title: 'New shift', presentation: 'modal' }}
          />
        </>
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      )}
    </Stack.Navigator>
  );
}
