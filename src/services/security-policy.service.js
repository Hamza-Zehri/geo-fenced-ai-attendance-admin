import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

const POLICY_DOC = 'settings/security_policy';
const FENCE_DOC = 'settings/geofence';

export const DEFAULT_POLICY = {
    deviceBindingRequired: true,
    blockSharedDevices: true,
    blockEmulators: true,
    blockRootedDevices: true,
    blockDeveloperMode: false,
    requireGeoFence: true,
    serverValidation: false,
    serverValidationUrl: '',
    rapidAttemptWindowMinutes: 5,
    rapidAttemptMaxAttempts: 4,
    maxPlausibleSpeedKmh: 130,
    faceMatchThreshold: 0.75,
    smileThreshold: 0.5,
    eyeClosedThreshold: 0.3,
    headTurnThreshold: 15.0,
};

export const SecurityPolicyService = {
    /**
     * Loads the active security policy.
     * The geo-fence reference is read from settings/geofence so this page
     * always shows the same circle configured on the Geo-Fence page.
     */
    getPolicy: async () => {
        try {
            const [policySnap, fenceSnap] = await Promise.all([
                getDoc(doc(db, 'settings', 'security_policy')),
                getDoc(doc(db, 'settings', 'geofence')),
            ]);

            const policy = policySnap.exists() ? policySnap.data() : {};
            const fence = fenceSnap.exists() ? fenceSnap.data() : {};

            return {
                ...DEFAULT_POLICY,
                ...policy,
                geofence: fence,
            };
        } catch (error) {
            console.error('SecurityPolicyService.getPolicy:', error);
            throw error;
        }
    },

    /**
     * Persists the policy. The mobile app (which reads settings/security_policy)
     * picks the settings up instantly.
     */
    savePolicy: async (values) => {
        try {
            const policy = {
                deviceBindingRequired: !!values.deviceBindingRequired,
                blockSharedDevices: !!values.blockSharedDevices,
                blockEmulators: !!values.blockEmulators,
                blockRootedDevices: !!values.blockRootedDevices,
                blockDeveloperMode: !!values.blockDeveloperMode,
                requireGeoFence: !!values.requireGeoFence,
                serverValidation: !!values.serverValidation,
                serverValidationUrl: (values.serverValidationUrl || '').trim(),
                rapidAttemptWindowMinutes: Number(values.rapidAttemptWindowMinutes) || 5,
                rapidAttemptMaxAttempts: Number(values.rapidAttemptMaxAttempts) || 4,
                maxPlausibleSpeedKmh: Number(values.maxPlausibleSpeedKmh) || 130,
                faceMatchThreshold: Number(values.faceMatchThreshold) || 0.75,
                smileThreshold: Number(values.smileThreshold) || 0.5,
                eyeClosedThreshold: Number(values.eyeClosedThreshold) || 0.3,
                headTurnThreshold: Number(values.headTurnThreshold) || 15,
                updatedAt: new Date().toISOString(),
            };

            await setDoc(doc(db, 'settings', 'security_policy'), policy, { merge: true });

            return { success: true };
        } catch (error) {
            console.error('SecurityPolicyService.savePolicy:', error);
            return { success: false, error: error.message };
        }
    },
};
