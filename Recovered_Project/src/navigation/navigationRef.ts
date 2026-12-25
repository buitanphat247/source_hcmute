import { CommonActions, createNavigationContainerRef, StackActions } from '@react-navigation/native';
import type { RootStackParamList } from '../types';

/**
 * Reconstructed from Metro Module 560 (rootNavigate, rootPush, rootReplace, rootReset)
 */
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

export function rootNavigate<RouteName extends keyof RootStackParamList>(
  name: RouteName,
  params?: RootStackParamList[RouteName]
): void {
  if (navigationRef.isReady()) {
    (navigationRef.navigate as (route: RouteName, routeParams?: RootStackParamList[RouteName]) => void)(
      name,
      params
    );
  }
}

export function rootPush<RouteName extends keyof RootStackParamList>(
  name: RouteName,
  params?: RootStackParamList[RouteName]
): void {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(StackActions.push(name as string, params));
  }
}

export function rootReplace<RouteName extends keyof RootStackParamList>(
  name: RouteName,
  params?: RootStackParamList[RouteName]
): void {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(StackActions.replace(name as string, params));
  }
}

export function rootReset<RouteName extends keyof RootStackParamList>(
  name: RouteName,
  params?: RootStackParamList[RouteName]
): void {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: name as string, params }],
      })
    );
  }
}

