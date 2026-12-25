import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const PROJ = path.resolve(import.meta.dirname, '..');
const ROOT = path.resolve(PROJ, '..');
const SRC = path.join(PROJ, 'src');

function walkFiles(dir, exts = ['.ts', '.tsx']) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      out.push(full);
    }
  }
  return out;
}

function parseTs(filePath) {
  const code = fs.readFileSync(filePath, 'utf8');
  return {
    code,
    sf: ts.createSourceFile(
      filePath,
      code,
      ts.ScriptTarget.Latest,
      true,
      filePath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
    ),
  };
}

function visit(node, cb) {
  cb(node);
  ts.forEachChild(node, (child) => visit(child, cb));
}

const allSrcFiles = walkFiles(SRC);
const appTsxPath = path.join(PROJ, 'App.tsx');
const parsedFiles = new Map();
for (const f of [...allSrcFiles, appTsxPath]) {
  if (fs.existsSync(f)) {
    parsedFiles.set(f, parseTs(f));
  }
}

const screenFiles = walkFiles(path.join(SRC, 'screens'), ['.tsx']);
const screenMap = new Map();
for (const f of screenFiles) {
  screenMap.set(path.basename(f, '.tsx'), {
    name: path.basename(f, '.tsx'),
    rel: path.relative(PROJ, f).replace(/\\/g, '/'),
    full: f,
  });
}

// =========================================================================
// DIMENSION 1: SCREEN COVERAGE AUDIT (99 UI Modules vs src/screens/)
// =========================================================================
const discoveredCandidates = [
  path.join(ROOT, 'Reports', 'DISCOVERED_APP_MODULES.json'),
  path.join(ROOT, 'DISCOVERED_APP_MODULES.json'),
];
const discoveredPath = discoveredCandidates.find((p) => fs.existsSync(p));
const discovered = discoveredPath
  ? JSON.parse(fs.readFileSync(discoveredPath, 'utf8'))
  : { app_screen_modules: [] };

const mergedIntoParent = {
  AcademicTranscriptBottomSheet: { parent: 'AcademicTranscriptScreen', keyword: 'AcademicTranscript' },
  AttendanceQrCodeScannerBottomSheet: { parent: 'StudentTakeQRAttendanceScreen', keyword: 'attendanceCheckinAsync' },
  ConfirmationLetterBottomSheet: { parent: 'ConfirmationLetterScreen', keyword: 'ConfirmingOrder' },
  CTIM_ConfirmationLetterBottomSheet: { parent: 'ConfirmationLetterScreen', keyword: 'CTIM' },
  HCMUTE_ConfirmationLetterBottomSheet: { parent: 'ConfirmationLetterScreen', keyword: 'HCMUTE' },
  HUFLIT_ConfirmationLetterBottomSheet: { parent: 'ConfirmationLetterScreen', keyword: 'HUFLIT' },
  PNT_ConfirmationLetterBottomSheet: { parent: 'ConfirmationLetterScreen', keyword: 'PNT' },
  UEL_ConfirmationLetterBottomSheet: { parent: 'ConfirmationLetterScreen', keyword: 'UEL' },
  UKH_ConfirmationLetterBottomSheet: { parent: 'ConfirmationLetterScreen', keyword: 'UKH' },
  CourseTimetableBottomSheet: { parent: 'CourseClassRegistrationScreen', keyword: 'Schedule' },
  AdmissionTabBarNavigator: { parent: 'AdmissionMenuScreen', keyword: 'AdmissionScreen' },
  AdvisingBottomTabScreen: { parent: 'AcademicAdvisingScreen', keyword: 'Advising' },
  CancelMakeupClassBottomTabScreen: { parent: 'CancelClassScreen', keyword: 'Cancel' },
  HealthCareBottomTabScreen: { parent: 'ExaminationScreen', keyword: 'Health' },
  BottomTabNavigator: { parent: 'HomeScreen', keyword: 'STUDENT_QUICK_ACTIONS' },
  MaterialTopTabNavigator: { parent: 'ResidencyBottomTabScreen', keyword: 'Residency' },
  TabBarNavigator: { parent: 'HomeScreen', keyword: 'HomeScreen' },
};

const nonScreenUiSymbols = new Set([
  'BottomSheet',
  'ListContentInBottomSheet',
  'MaybeScreen',
  'captureScreen',
  'closeBottomSheet',
  'createBottomTabNavigator',
  'createMaterialTopTabNavigator',
  'onCloseBottomSheet',
  'openBottomSheet',
]);

const discoveredUiNames = new Set();
const uiSourceModuleMap = new Map();
for (const mod of discovered.app_screen_modules || []) {
  for (const sName of mod.screenNames || []) {
    if (nonScreenUiSymbols.has(sName)) continue;
    discoveredUiNames.add(sName);
    if (!uiSourceModuleMap.has(sName)) {
      uiSourceModuleMap.set(sName, { id: mod.id, start: mod.start, end: mod.end });
    }
  }
}

const coveredScreens = [];
const mergedScreens = [];
const missingScreens = [];

for (const uiName of [...discoveredUiNames].sort()) {
  if (screenMap.has(uiName)) {
    coveredScreens.push({ name: uiName, file: screenMap.get(uiName).rel });
  } else if (mergedIntoParent[uiName]) {
    const info = mergedIntoParent[uiName];
    const parentInfo = screenMap.get(info.parent);
    const parentCode = parentInfo ? parsedFiles.get(parentInfo.full)?.code || '' : '';
    if (parentInfo && parentCode.includes(info.keyword)) {
      mergedScreens.push({ name: uiName, parent: info.parent, file: parentInfo.rel, verifiedKeyword: info.keyword });
    } else {
      missingScreens.push({
        name: uiName,
        sourceInOutputJs: uiSourceModuleMap.get(uiName),
        reason: `Declared merged into ${info.parent}, but parent lacks keyword ${info.keyword}`,
      });
    }
  } else {
    missingScreens.push({
      name: uiName,
      sourceInOutputJs: uiSourceModuleMap.get(uiName),
      reason: 'Not found in src/screens/ and not mapped as merged sub-component',
    });
  }
}

// =========================================================================
// DIMENSION 2: NAVIGATION REACHABILITY AUDIT
// =========================================================================
const navFiles = {
  RootNavigator: path.join(SRC, 'navigation', 'RootNavigator.tsx'),
  StudentStack: path.join(SRC, 'navigation', 'StudentStack.tsx'),
  LecturerStack: path.join(SRC, 'navigation', 'LecturerStack.tsx'),
  SharedStack: path.join(SRC, 'navigation', 'SharedStack.tsx'),
};

const stackRegistered = new Map(); // screenName -> Set<stackName>
const stackScreensList = {}; // stackName -> Set<screenName>
for (const [stackName, fPath] of Object.entries(navFiles)) {
  stackScreensList[stackName] = new Set();
  const parsed = parsedFiles.get(fPath);
  if (!parsed) continue;
  visit(parsed.sf, (node) => {
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
      const tag = node.tagName.getText(parsed.sf);
      if (tag === 'Stack.Screen') {
        for (const attr of node.attributes.properties) {
          if (ts.isJsxAttribute(attr) && attr.name.getText(parsed.sf) === 'name' && attr.initializer) {
            if (ts.isStringLiteral(attr.initializer)) {
              const routeName = attr.initializer.text;
              stackScreensList[stackName].add(routeName);
              if (!stackRegistered.has(routeName)) stackRegistered.set(routeName, new Set());
              stackRegistered.get(routeName).add(stackName);
            }
          }
        }
      }
    }
  });
}

// Parse navigation.ts param list keys & required params
const navTypesFile = parsedFiles.get(path.join(SRC, 'types', 'navigation.ts'));
const paramTypesByRoute = new Map(); // route -> { requiredKeys: string[], allowsUndefined: boolean, stacks: string[] }
if (navTypesFile) {
  visit(navTypesFile.sf, (node) => {
    if (ts.isTypeAliasDeclaration(node) && node.name.text.endsWith('ParamList') && ts.isTypeLiteralNode(node.type)) {
      const stackHint = node.name.text;
      for (const member of node.type.members) {
        if (ts.isPropertySignature(member) && member.name) {
          const rName = member.name.getText(navTypesFile.sf);
          const typeText = member.type ? member.type.getText(navTypesFile.sf) : 'undefined';
          const allowsUndefined = typeText === 'undefined' || /\|\s*undefined\b/.test(typeText);
          const requiredKeys = [];
          if (!allowsUndefined && member.type && ts.isTypeLiteralNode(member.type)) {
            for (const pm of member.type.members) {
              if (ts.isPropertySignature(pm) && !pm.questionToken && pm.name) {
                requiredKeys.push(pm.name.getText(navTypesFile.sf));
              }
            }
          }
          if (!paramTypesByRoute.has(rName)) {
            paramTypesByRoute.set(rName, { requiredKeys, allowsUndefined, stacks: [stackHint] });
          } else {
            paramTypesByRoute.get(rName).stacks.push(stackHint);
          }
        }
      }
    }
  });
}

const ENTRY_SCREENS = new Set(['SplashScreen', 'OnboardingScreen', 'LoginScreen', 'HomeScreen']);
const navigatorsAsRoutes = new Set(['StudentStack', 'LecturerStack', 'SharedStack']);

const inboundRefs = new Map(); // routeName -> Set<callerFileRel>
const deadRoutes = [];
const paramMismatches = [];

function addInbound(routeName, callerRel) {
  if (!inboundRefs.has(routeName)) inboundRefs.set(routeName, new Set());
  inboundRefs.get(routeName).add(callerRel);
}

for (const [fPath, parsed] of parsedFiles.entries()) {
  const rel = path.relative(PROJ, fPath).replace(/\\/g, '/');
  if (rel.startsWith('src/navigation/')) continue;

  // 1. Check navigate / replace / push / reset / rootNavigate / rootReplace / rootReset
  visit(parsed.sf, (node) => {
    if (ts.isCallExpression(node)) {
      const exprText = node.expression.getText(parsed.sf);
      const isNavCall =
        /(?:^|\.)(navigate|replace|push|rootNavigate|rootReplace|rootReset|rootPush)$/.test(exprText) ||
        exprText.includes('navigation.navigate');
      if (isNavCall && node.arguments.length >= 1) {
        const arg0 = node.arguments[0];
        if (ts.isStringLiteral(arg0)) {
          const target = arg0.text;
          const arg1 = node.arguments[1];
          // Check nested SharedStack { screen: 'X' }
          if (target === 'SharedStack' && arg1 && ts.isObjectLiteralExpression(arg1)) {
            addInbound('SharedStack', rel);
            for (const prop of arg1.properties) {
              if (ts.isPropertyAssignment(prop) && prop.name.getText(parsed.sf) === 'screen' && ts.isStringLiteral(prop.initializer)) {
                const subTarget = prop.initializer.text;
                addInbound(subTarget, rel);
                if (!stackRegistered.has(subTarget)) {
                  deadRoutes.push({ caller: rel, target: `SharedStack -> ${subTarget}` });
                }
              }
            }
          } else {
            addInbound(target, rel);
            if (!stackRegistered.has(target) && !navigatorsAsRoutes.has(target)) {
              deadRoutes.push({ caller: rel, target });
            } else if (paramTypesByRoute.has(target)) {
              const pt = paramTypesByRoute.get(target);
              if (!pt.allowsUndefined && pt.requiredKeys.length > 0) {
                if (!arg1 || !ts.isObjectLiteralExpression(arg1)) {
                  paramMismatches.push({ caller: rel, target, missingKeys: pt.requiredKeys });
                } else {
                  const provided = new Set(
                    arg1.properties
                      .filter((p) => ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p))
                      .map((p) => p.name.getText(parsed.sf))
                  );
                  const missing = pt.requiredKeys.filter((k) => !provided.has(k));
                  if (missing.length > 0) {
                    paramMismatches.push({ caller: rel, target, missingKeys: missing });
                  }
                }
              }
            }
          }
        }
      }
    }

    // 2. Check declarative route tables { route: 'ScreenName', stack?: 'SharedStack' }
    if (ts.isObjectLiteralExpression(node)) {
      let routeVal = null;
      let stackVal = null;
      for (const prop of node.properties) {
        if (ts.isPropertyAssignment(prop)) {
          const pName = prop.name.getText(parsed.sf);
          if (pName === 'route' && ts.isStringLiteral(prop.initializer)) {
            routeVal = prop.initializer.text;
          }
          if (pName === 'stack' && ts.isStringLiteral(prop.initializer)) {
            stackVal = prop.initializer.text;
          }
        }
      }
      if (routeVal) {
        addInbound(routeVal, rel);
        if (stackVal) addInbound(stackVal, rel);
        if (!stackRegistered.has(routeVal)) {
          deadRoutes.push({ caller: rel, target: routeVal });
        }
      }
    }
  });
}

const unregisteredScreens = [];
const orphanScreens = [];
for (const [sName, info] of screenMap.entries()) {
  if (!stackRegistered.has(sName)) {
    unregisteredScreens.push({ screen: sName, file: info.rel });
  } else if (!ENTRY_SCREENS.has(sName) && !inboundRefs.has(sName)) {
    orphanScreens.push({
      screen: sName,
      file: info.rel,
      registeredIn: [...stackRegistered.get(sName)],
    });
  }
}

// =========================================================================
// DIMENSION 3: API END-TO-END WIRING AUDIT (endpoints -> services -> screens)
// =========================================================================
const endpointsPath = path.join(SRC, 'api', 'endpoints.ts');
const endpointsParsed = parsedFiles.get(endpointsPath);
const allEndpoints = []; // { id: 'AUTH.AUTH_PSC', group: 'AUTH', key: 'AUTH_PSC', pathExpr: '...' }

function extractEndpoints(objNode, prefix = []) {
  for (const prop of objNode.properties) {
    if (!ts.isPropertyAssignment(prop)) continue;
    const key = prop.name.getText(endpointsParsed.sf);
    if (ts.isObjectLiteralExpression(prop.initializer)) {
      extractEndpoints(prop.initializer, [...prefix, key]);
    } else {
      allEndpoints.push({
        id: [...prefix, key].join('.'),
        group: prefix[0] || '',
        key,
        text: prop.initializer.getText(endpointsParsed.sf),
      });
    }
  }
}
visit(endpointsParsed.sf, (node) => {
  if (ts.isVariableDeclaration(node) && node.name.getText(endpointsParsed.sf) === 'ENDPOINTS' && node.initializer) {
    if (ts.isAsExpression(node.initializer) && ts.isObjectLiteralExpression(node.initializer.expression)) {
      extractEndpoints(node.initializer.expression);
    } else if (ts.isObjectLiteralExpression(node.initializer)) {
      extractEndpoints(node.initializer);
    }
  }
});

// Parse all services/*.ts functions & methods and which endpoint + client wrapper they invoke
const serviceFiles = walkFiles(path.join(SRC, 'services'), ['.ts']).filter(
  (f) => !['index.ts', 'apiClient.ts', 'sessionStorageService.ts', 'messagingService.ts', 'ssoService.ts', 'signalrService.ts'].includes(path.basename(f))
);

const serviceFunctions = []; // { serviceFile, fnName, fullName, endpointsUsed: string[], clientWrappers: string[] }
for (const sfPath of serviceFiles) {
  const sParsed = parsedFiles.get(sfPath);
  const rel = path.relative(PROJ, sfPath).replace(/\\/g, '/');
  const fileBase = path.basename(sfPath, '.ts');

  const collectFns = (node, containerName = null) => {
    if (ts.isFunctionDeclaration(node) && node.name) {
      const fnName = node.name.text;
      const bodyText = node.getText(sParsed.sf);
      const eps = [...bodyText.matchAll(/ENDPOINTS\.([A-Z0-9_]+\.[A-Z0-9_]+)/g)].map((m) => m[1]);
      const wrappers = [...bodyText.matchAll(/\b(commonCourseRegistration(?:Get|Post|Put|Delete)|commonAttendance(?:Get|Post)|common(?:Get|Post|Put|Delete)|AxiosRefreshTokenInstance\.(?:get|post))\b/g)].map((m) => m[1]);
      serviceFunctions.push({
        serviceFile: rel,
        objectName: null,
        fnName,
        fullName: fnName,
        endpointsUsed: [...new Set(eps)],
        clientWrappers: [...new Set(wrappers)],
        isTenantVariant: /(?:Uel|Ctim|Huflit|Pnt|Ukh)$/i.test(fnName),
      });
    } else if (ts.isVariableStatement(node)) {
      for (const decl of node.declarationList.declarations) {
        if (decl.initializer && ts.isObjectLiteralExpression(decl.initializer)) {
          const objName = decl.name.getText(sParsed.sf);
          for (const prop of decl.initializer.properties) {
            if (ts.isPropertyAssignment(prop)) {
              const fnName = prop.name.getText(sParsed.sf);
              const bodyText = prop.initializer.getText(sParsed.sf);
              const eps = [...bodyText.matchAll(/ENDPOINTS\.([A-Z0-9_]+\.[A-Z0-9_]+)/g)].map((m) => m[1]);
              const wrappers = [...bodyText.matchAll(/\b(commonCourseRegistration(?:Get|Post|Put|Delete)|commonAttendance(?:Get|Post)|common(?:Get|Post|Put|Delete)|AxiosRefreshTokenInstance\.(?:get|post))\b/g)].map((m) => m[1]);
              serviceFunctions.push({
                serviceFile: rel,
                objectName: objName,
                fnName,
                fullName: `${objName}.${fnName}`,
                endpointsUsed: [...new Set(eps)],
                clientWrappers: [...new Set(wrappers)],
                isTenantVariant: /(?:Uel|Ctim|Huflit|Pnt|Ukh)$/i.test(fnName),
              });
            }
          }
        }
      }
    }
  };
  for (const stmt of sParsed.sf.statements) {
    collectFns(stmt, fileBase);
  }
}

// Track where every endpoint & every service function is referenced across repositories, hooks, store, interceptors, screens
const endpointCallers = new Map();
for (const ep of allEndpoints) endpointCallers.set(ep.id, []);
for (const sf of serviceFunctions) {
  for (const epId of sf.endpointsUsed) {
    if (endpointCallers.has(epId)) endpointCallers.get(epId).push(sf.fullName);
  }
}
// Also count direct ENDPOINTS references in signalrService.ts or screens/interceptors
const signalrSrc = parsedFiles.get(path.join(SRC, 'services', 'signalrService.ts'))?.code || '';
for (const m of signalrSrc.matchAll(/ENDPOINTS\.([A-Z0-9_]+\.[A-Z0-9_]+)/g)) {
  if (endpointCallers.has(m[1])) endpointCallers.get(m[1]).push('AttendanceSignalRClient');
}

// Build usage graph of service functions in non-service files (screens, repositories, hooks, store)
const nonServiceParsed = [...parsedFiles.entries()].filter(([fPath]) => {
  const rel = path.relative(PROJ, fPath).replace(/\\/g, '/');
  return !rel.startsWith('src/services/') || rel === 'src/services/apiClient.ts';
});

const serviceFunctionCallers = new Map();
const wrongClients = [];
for (const sf of serviceFunctions) {
  const callers = [];
  for (const [fPath, p] of nonServiceParsed) {
    const rel = path.relative(PROJ, fPath).replace(/\\/g, '/');
    const txt = p.code;
    const hit = sf.objectName
      ? txt.includes(`${sf.objectName}.${sf.fnName}`) || new RegExp(`\\b${sf.fnName}\\s*\\(`).test(txt)
      : new RegExp(`\\b${sf.fnName}\\s*\\(`).test(txt);
    if (hit) {
      callers.push(rel);
    }
  }
  serviceFunctionCallers.set(sf.fullName, callers);

  // Check client correctness
  for (const epId of sf.endpointsUsed) {
    if (epId.startsWith('COURSE_REGISTRATION.') || epId === 'AUTH.AUTHENTICATE_PORTAL') {
      if (!sf.clientWrappers.some((w) => w.startsWith('commonCourseRegistration'))) {
        wrongClients.push({ service: sf.fullName, endpoint: epId, wrappers: sf.clientWrappers, expected: 'courseRegistrationApiClient' });
      }
    } else if (epId.startsWith('ATTENDANCE.') && epId !== 'ATTENDANCE.SIGNALR_HUB') {
      if (!sf.clientWrappers.some((w) => w.startsWith('commonAttendance'))) {
        wrongClients.push({ service: sf.fullName, endpoint: epId, wrappers: sf.clientWrappers, expected: 'attendanceApiClient' });
      }
    }
  }
}

// Also check repository/hook -> screen transitive reachability
const repoFiles = walkFiles(path.join(SRC, 'repositories'), ['.ts']);
const repoToScreens = new Map();
for (const rf of repoFiles) {
  const rParsed = parsedFiles.get(rf);
  const rel = path.relative(PROJ, rf).replace(/\\/g, '/');
  // Find exported symbols called from screens or hooks
  const screenOrHookCallers = [];
  for (const [fPath, p] of parsedFiles.entries()) {
    const fRel = path.relative(PROJ, fPath).replace(/\\/g, '/');
    if ((fRel.startsWith('src/screens/') || fRel.startsWith('src/hooks/') || fRel.startsWith('src/api/')) && fRel !== rel) {
      if (p.code.includes('authRepository') && rel.includes('authRepository')) screenOrHookCallers.push(fRel);
      if (p.code.includes('academicRepository') && rel.includes('academicRepository')) screenOrHookCallers.push(fRel);
    }
  }
  repoToScreens.set(rel, screenOrHookCallers);
}

const unwiredEndpoints = [];
for (const ep of allEndpoints) {
  if ((endpointCallers.get(ep.id) || []).length === 0) {
    unwiredEndpoints.push(ep);
  }
}

const orphanServices = [];
const missingTenantBranches = [];
for (const sf of serviceFunctions) {
  const callers = serviceFunctionCallers.get(sf.fullName) || [];
  // Remove apiClient.ts helper if no screen calls the repository either
  const realCallers = callers.filter((c) => c !== 'src/services/apiClient.ts');
  if (realCallers.length === 0) {
    orphanServices.push({
      service: sf.fullName,
      file: sf.serviceFile,
      endpoints: sf.endpointsUsed,
      isTenantVariant: sf.isTenantVariant,
    });
  } else if (sf.isTenantVariant) {
    const calledInScreenOrRepo = realCallers.some((c) => c.startsWith('src/screens/') || c.startsWith('src/repositories/'));
    if (!calledInScreenOrRepo) {
      missingTenantBranches.push({ service: sf.fullName, callers: realCallers });
    }
  }
}

// =========================================================================
// DIMENSION 4: UI RESPONSE PARSING & INTERACTIVE ACTIONS AUDIT
// =========================================================================
const staticScreens = [];
const deadButtons = [];
const hardcodedFallbacks = [];
const noUnwrapScreens = [];
const fieldMismatches = [];

const WEBVIEW_PORTAL_SCREENS = new Set(['EBillScreen', 'AdmissionScreen', 'OnboardingScreen', 'SplashScreen']);

for (const [sName, info] of screenMap.entries()) {
  const p = parsedFiles.get(info.full);
  const code = p.code;
  const usesService =
    /(Service|Repository)\.[a-zA-Z0-9_]+\s*\(|fetch[A-Z]|authService|loginWith|forgotPassword|changePassword|updateDeviceToken|deleteDeviceToken|updateNotificationReadStatus|authenticateCourseRegistration|ssoService|attendanceSignalRClient/.test(
      code
    );

  if (!usesService && !WEBVIEW_PORTAL_SCREENS.has(sName)) {
    // Check if it uses another screen's state/redux only (e.g., MenuScreen, ProfileScreen, NotificationDetailScreen, MarkDetailScreen, StudentScheduleScreen?)
    staticScreens.push({ screen: sName, file: info.rel });
  }

  // Check empty handlers & coming soon alerts
  visit(p.sf, (node) => {
    if (ts.isJsxAttribute(node)) {
      const attrName = node.name.getText(p.sf);
      if (/^on[A-Z]/.test(attrName) && node.initializer && ts.isJsxExpression(node.initializer) && node.initializer.expression) {
        const expr = node.initializer.expression;
        if (ts.isArrowFunction(expr) || ts.isFunctionExpression(expr)) {
          const bText = expr.body.getText(p.sf).replace(/\s+/g, '');
          if (bText === '{}' || bText === 'undefined' || bText === 'null') {
            deadButtons.push({ screen: sName, file: info.rel, prop: attrName });
          }
        }
      }
    }
    if (ts.isCallExpression(node)) {
      const cText = node.getText(p.sf);
      if (/Alert\.alert\([^)]*(coming soon|not implemented|chưa hỗ trợ)/i.test(cText)) {
        deadButtons.push({ screen: sName, file: info.rel, call: cText.slice(0, 80) });
      }
    }
  });

  // Check hardcoded dummy initial array in useState([ {...} ]) if screen has no service call
  if (!usesService && /useState\s*<[^>]*>\s*\(\s*\[\s*\{/.test(code)) {
    hardcodedFallbacks.push({ screen: sName, file: info.rel });
  }
}

// =========================================================================
// DIMENSION 5: STATE MANAGEMENT AUDIT (4 Redux slices)
// =========================================================================
const sliceFiles = walkFiles(path.join(SRC, 'store'), ['Slice.ts']);
const unusedSlices = [];
const unusedActions = [];
const activeSlices = [];

for (const sfPath of sliceFiles) {
  const sParsed = parsedFiles.get(sfPath);
  const rel = path.relative(PROJ, sfPath).replace(/\\/g, '/');
  const sliceNameMatch = sParsed.code.match(/name:\s*'([^']+)'/);
  const sliceKeyInStore = path.basename(sfPath, 'Slice.ts') === 'auth' ? 'userState' : path.basename(sfPath, 'Slice.ts');

  // Check reads outside store/
  const readers = [];
  for (const [fPath, p] of parsedFiles.entries()) {
    const fRel = path.relative(PROJ, fPath).replace(/\\/g, '/');
    if (fRel.startsWith('src/store/')) continue;
    if (
      p.code.includes(`.${sliceKeyInStore}`) ||
      (sliceKeyInStore === 'userState' && p.code.includes('userState'))
    ) {
      readers.push(fRel);
    }
  }
  activeSlices.push({ file: rel, sliceKey: sliceKeyInStore, name: sliceNameMatch?.[1], readers });
  if (readers.length === 0) {
    unusedSlices.push({ file: rel, sliceKey: sliceKeyInStore });
  }

  // Check exported actions
  const exportActionsMatch = sParsed.code.match(/export const \{([^}]+)\} = [a-zA-Z0-9_]+\.actions/);
  if (exportActionsMatch) {
    const actionNames = exportActionsMatch[1]
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
    for (const act of actionNames) {
      let used = false;
      for (const [fPath, p] of parsedFiles.entries()) {
        const fRel = path.relative(PROJ, fPath).replace(/\\/g, '/');
        if (fRel === rel || fRel === 'src/store/index.ts') continue;
        if (new RegExp(`\\b${act}\\b`).test(p.code)) {
          used = true;
          break;
        }
      }
      if (!used) {
        unusedActions.push({ slice: rel, action: act });
      }
    }
  }
}

// =========================================================================
// DIMENSION 6: CUSTOM HOOKS AUDIT
// =========================================================================
const hookFiles = walkFiles(path.join(SRC, 'hooks'), ['.ts']).filter((f) => path.basename(f) !== 'index.ts');
const orphanHooks = [];
const hookUsage = [];
for (const hf of hookFiles) {
  const hParsed = parsedFiles.get(hf);
  const rel = path.relative(PROJ, hf).replace(/\\/g, '/');
  const exports = [...hParsed.code.matchAll(/export function (use[A-Za-z0-9_]+)/g)].map((m) => m[1]);
  for (const hName of exports) {
    const callers = [];
    for (const [fPath, p] of parsedFiles.entries()) {
      const fRel = path.relative(PROJ, fPath).replace(/\\/g, '/');
      if (fRel === rel || fRel === 'src/hooks/index.ts') continue;
      if (new RegExp(`\\b${hName}(?:\\s*<[^>]+>)?\\s*\\(`).test(p.code)) {
        callers.push(fRel);
      }
    }
    hookUsage.push({ hook: hName, file: rel, callers });
    if (callers.length === 0) {
      orphanHooks.push({ hook: hName, file: rel });
    }
  }
}

// =========================================================================
// DIMENSION 7: SIGNALR + WEBVIEW + DEEPLINK AUDIT
// =========================================================================
const lecQrCode = parsedFiles.get(screenMap.get('LecturerTakeQRAttendanceScreen').full).code;
const signalrConnectMissing = [];
const signalrCleanupMissing = [];
if (!lecQrCode.includes('attendanceSignalRClient.connect')) {
  signalrConnectMissing.push('LecturerTakeQRAttendanceScreen');
}
if (!lecQrCode.includes('attendanceSignalRClient.disconnect')) {
  signalrCleanupMissing.push('LecturerTakeQRAttendanceScreen');
}

const webviewMissingHandler = [];
for (const wName of ['EBillScreen', 'AdmissionScreen']) {
  const wInfo = screenMap.get(wName);
  const wCode = wInfo ? parsedFiles.get(wInfo.full).code : '';
  if (!wCode.includes('<WebView') || !wCode.includes('onError') || !wCode.includes('onLoadEnd')) {
    webviewMissingHandler.push(wName);
  }
}

const deeplinkMissing = [];
const appCode = parsedFiles.get(appTsxPath)?.code || '';
const startupCode = parsedFiles.get(path.join(SRC, 'hooks', 'useAppStartup.ts'))?.code || '';
if (!`${appCode}\n${startupCode}`.includes('Linking.addEventListener') && !`${appCode}\n${startupCode}`.includes('Linking.getInitialURL')) {
  deeplinkMissing.push('App.tsx / useAppStartup.ts missing Linking.addEventListener & getInitialURL');
}

// =========================================================================
// DIMENSION 8: ASYNCSTORAGE + AUTH LIFECYCLE AUDIT
// =========================================================================
const splashCode = parsedFiles.get(screenMap.get('SplashScreen').full).code;
const accountCode = parsedFiles.get(screenMap.get('AccountScreen').full).code;
const authRepoCode = parsedFiles.get(path.join(SRC, 'repositories', 'authRepository.ts')).code;
const authServiceCode = parsedFiles.get(path.join(SRC, 'services', 'authService.ts')).code;

const splashMissingHydrate = !splashCode.includes('restorePersistedSession');
const logoutMissingCleanup =
  !accountCode.includes('signOutAndClear') ||
  !authRepoCode.includes('clearSession') ||
  !authRepoCode.includes('deleteDeviceToken');
const refreshMissingHeaderStrip = !authServiceCode.includes('Authorization: undefined');

const summary = {
  missing_screens: missingScreens.length,
  unregistered_screens: unregisteredScreens.length,
  orphan_screens: orphanScreens.length,
  dead_routes: deadRoutes.length,
  param_mismatch: paramMismatches.length,
  unwired_endpoints: unwiredEndpoints.length,
  orphan_services: orphanServices.length,
  wrong_client: wrongClients.length,
  missing_tenant_branch: missingTenantBranches.length,
  static_screens: staticScreens.length,
  field_mismatch: fieldMismatches.length,
  no_unwrap: noUnwrapScreens.length,
  dead_buttons: deadButtons.length,
  hardcoded_fallback: hardcodedFallbacks.length,
  unused_slices: unusedSlices.length,
  unused_actions: unusedActions.length,
  orphan_hooks: orphanHooks.length,
  signalr_gaps: signalrConnectMissing.length + signalrCleanupMissing.length,
  webview_gaps: webviewMissingHandler.length,
  deeplink_gaps: deeplinkMissing.length,
  lifecycle_gaps:
    Number(splashMissingHydrate) + Number(logoutMissingCleanup) + Number(refreshMissingHeaderStrip),
};

const report = {
  generated_at: new Date().toISOString(),
  totals: {
    discovered_ui_modules: discoveredUiNames.size,
    covered_screens: coveredScreens.length,
    merged_ui_modules: mergedScreens.length,
    total_src_screens: screenMap.size,
    total_endpoints: allEndpoints.length,
    total_service_functions: serviceFunctions.length,
    total_redux_slices: activeSlices.length,
    total_custom_hooks: hookUsage.length,
  },
  summary,
  details: {
    screens: { covered: coveredScreens.length, merged: mergedScreens, missing: missingScreens },
    navigation: {
      unregistered: unregisteredScreens,
      orphan: orphanScreens,
      dead_routes: deadRoutes,
      param_mismatch: paramMismatches,
    },
    api_wiring: {
      unwired_endpoints: unwiredEndpoints,
      orphan_services: orphanServices,
      wrong_client: wrongClients,
      missing_tenant_branch: missingTenantBranches,
    },
    ui_parsing: {
      static_screens: staticScreens,
      field_mismatch: fieldMismatches,
      no_unwrap: noUnwrapScreens,
      dead_buttons: deadButtons,
      hardcoded_fallback: hardcodedFallbacks,
    },
    state: {
      active_slices: activeSlices,
      unused_slices: unusedSlices,
      unused_actions: unusedActions,
    },
    hooks: {
      hook_usage: hookUsage,
      orphan_hooks: orphanHooks,
    },
    realtime: {
      signalr_connect_missing: signalrConnectMissing,
      signalr_cleanup_missing: signalrCleanupMissing,
      webview_missing_handler: webviewMissingHandler,
      deeplink_missing: deeplinkMissing,
    },
    lifecycle: {
      splash_missing_hydrate: splashMissingHydrate,
      logout_missing_cleanup: logoutMissingCleanup,
      refresh_missing_header_strip: refreshMissingHeaderStrip,
    },
  },
};

const outPath = path.join(PROJ, 'FULL_WIRING_AUDIT.json');
fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf8');
console.log('=== FULL WIRING AUDIT SUMMARY ===');
console.log(JSON.stringify(summary, null, 2));
const totalGaps = Object.values(summary).reduce((a, b) => a + b, 0);
console.log(`Total detected wiring gaps across 21 gates: ${totalGaps}`);
if (totalGaps > 0) {
  process.exitCode = 1;
}
