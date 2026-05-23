import { Q as reactExports, C as isPromise, E as isRedirect, B as isNotFound, x as invariant, f as createControlledPromise, Z as rootRouteId, F as isServer$1, t as functionalUpdate$1, a as arraysEqual, g as createLRUCache, d as compileDecodeCharMap, $ as trimPath, Y as rewriteBasepath, e as composeRewrites, P as processRouteTree, N as processRouteMasks, X as resolvePath, c as cleanPath, a1 as trimPathRight, M as parseHref, o as executeRewriteInput, y as isDangerousProtocol, S as redirect, s as findSingleMatch, j as deepEqual, D as DEFAULT_PROTOCOL_ALLOWLIST, b as buildRouteBranch, w as interpolatePath, L as nullReplaceEqualDeep, U as replaceEqualDeep$1, I as last, i as decodePath, q as findFlatMatch, r as findRouteMatch, v as hasKeys, p as executeRewriteOutput, l as encodePathLikeUrl, a0 as trimPathLeft, G as joinPaths, a3 as useRouter, k as dummyMatchContext, J as matchContext, V as requireReactDom, n as exactPathTest, T as removeTrailingSlash, R as React, H as jsxRuntimeExports, A as isModuleNotFoundError, a2 as useHydrated, m as escapeHtml, z as isInlinableStylesheet, u as getAssetCrossOrigin, W as resolveManifestAssetLink, O as Outlet, K as notFound } from "./server-ojcDi70z.js";
var reactUse = reactExports.use;
function useForwardedRef(ref) {
  const innerRef = reactExports.useRef(null);
  reactExports.useImperativeHandle(ref, () => innerRef.current, []);
  return innerRef;
}
function encode(obj, stringify = String) {
  const result = new URLSearchParams();
  for (const key in obj) {
    const val = obj[key];
    if (val !== void 0) result.set(key, stringify(val));
  }
  return result.toString();
}
function toValue(str) {
  if (!str) return "";
  if (str === "false") return false;
  if (str === "true") return true;
  return +str * 0 === 0 && +str + "" === str ? +str : str;
}
function decode(str) {
  const searchParams = new URLSearchParams(str);
  const result = /* @__PURE__ */ Object.create(null);
  for (const [key, value] of searchParams.entries()) {
    const previousValue = result[key];
    if (previousValue == null) result[key] = toValue(value);
    else if (Array.isArray(previousValue)) previousValue.push(toValue(value));
    else result[key] = [previousValue, toValue(value)];
  }
  return result;
}
const defaultParseSearch = parseSearchWith(JSON.parse);
const defaultStringifySearch = stringifySearchWith(JSON.stringify, JSON.parse);
function parseSearchWith(parser) {
  return (searchStr) => {
    if (searchStr[0] === "?") searchStr = searchStr.substring(1);
    const query = decode(searchStr);
    for (const key in query) {
      const value = query[key];
      if (typeof value === "string") try {
        query[key] = parser(value);
      } catch (_err) {
      }
    }
    return query;
  };
}
function stringifySearchWith(stringify, parser) {
  const hasParser = typeof parser === "function";
  function stringifyValue(val) {
    if (typeof val === "object" && val !== null) try {
      return stringify(val);
    } catch (_err) {
    }
    else if (hasParser && typeof val === "string") try {
      parser(val);
      return stringify(val);
    } catch (_err) {
    }
    return val;
  }
  return (search) => {
    const searchStr = encode(search, stringifyValue);
    return searchStr ? `?${searchStr}` : "";
  };
}
const triggerOnReady = (inner) => {
  if (!inner.rendered) {
    inner.rendered = true;
    return inner.onReady?.();
  }
};
const resolvePreload = (inner, matchId) => {
  return !!(inner.preload && !inner.router.stores.matchStores.has(matchId));
};
const buildMatchContext = (inner, index, includeCurrentMatch = true) => {
  const context = { ...inner.router.options.context ?? {} };
  const end = includeCurrentMatch ? index : index - 1;
  for (let i = 0; i <= end; i++) {
    const innerMatch = inner.matches[i];
    if (!innerMatch) continue;
    const m = inner.router.getMatch(innerMatch.id);
    if (!m) continue;
    Object.assign(context, m.__routeContext, m.__beforeLoadContext);
  }
  return context;
};
const getNotFoundBoundaryIndex = (inner, err) => {
  if (!inner.matches.length) return;
  const requestedRouteId = err.routeId;
  const matchedRootIndex = inner.matches.findIndex((m) => m.routeId === inner.router.routeTree.id);
  const rootIndex = matchedRootIndex >= 0 ? matchedRootIndex : 0;
  let startIndex = requestedRouteId ? inner.matches.findIndex((match) => match.routeId === requestedRouteId) : inner.firstBadMatchIndex ?? inner.matches.length - 1;
  if (startIndex < 0) startIndex = rootIndex;
  for (let i = startIndex; i >= 0; i--) {
    const match = inner.matches[i];
    if (inner.router.looseRoutesById[match.routeId].options.notFoundComponent) return i;
  }
  return requestedRouteId ? startIndex : rootIndex;
};
const handleRedirectAndNotFound = (inner, match, err) => {
  if (!isRedirect(err) && !isNotFound(err)) return;
  if (isRedirect(err) && err.redirectHandled && !err.options.reloadDocument) throw err;
  if (match) {
    match._nonReactive.beforeLoadPromise?.resolve();
    match._nonReactive.loaderPromise?.resolve();
    match._nonReactive.beforeLoadPromise = void 0;
    match._nonReactive.loaderPromise = void 0;
    match._nonReactive.error = err;
    inner.updateMatch(match.id, (prev) => ({
      ...prev,
      status: isRedirect(err) ? "redirected" : isNotFound(err) ? "notFound" : prev.status === "pending" ? "success" : prev.status,
      context: buildMatchContext(inner, match.index),
      isFetching: false,
      error: err
    }));
    if (isNotFound(err) && !err.routeId) err.routeId = match.routeId;
    match._nonReactive.loadPromise?.resolve();
  }
  if (isRedirect(err)) {
    inner.rendered = true;
    err.options._fromLocation = inner.location;
    err.redirectHandled = true;
    err = inner.router.resolveRedirect(err);
  }
  throw err;
};
const shouldSkipLoader = (inner, matchId) => {
  const match = inner.router.getMatch(matchId);
  if (!match) return true;
  if (match.ssr === false) return true;
  return false;
};
const syncMatchContext = (inner, matchId, index) => {
  const nextContext = buildMatchContext(inner, index);
  inner.updateMatch(matchId, (prev) => {
    return {
      ...prev,
      context: nextContext
    };
  });
};
const handleSerialError = (inner, index, err, routerCode) => {
  const { id: matchId, routeId } = inner.matches[index];
  const route = inner.router.looseRoutesById[routeId];
  if (err instanceof Promise) throw err;
  err.routerCode = routerCode;
  inner.firstBadMatchIndex ??= index;
  handleRedirectAndNotFound(inner, inner.router.getMatch(matchId), err);
  try {
    route.options.onError?.(err);
  } catch (errorHandlerErr) {
    err = errorHandlerErr;
    handleRedirectAndNotFound(inner, inner.router.getMatch(matchId), err);
  }
  inner.updateMatch(matchId, (prev) => {
    prev._nonReactive.beforeLoadPromise?.resolve();
    prev._nonReactive.beforeLoadPromise = void 0;
    prev._nonReactive.loadPromise?.resolve();
    return {
      ...prev,
      error: err,
      status: "error",
      isFetching: false,
      updatedAt: Date.now(),
      abortController: new AbortController()
    };
  });
  if (!inner.preload && !isRedirect(err) && !isNotFound(err)) inner.serialError ??= err;
};
const isBeforeLoadSsr = (inner, matchId, index, route) => {
  const existingMatch = inner.router.getMatch(matchId);
  const parentMatchId = inner.matches[index - 1]?.id;
  const parentMatch = parentMatchId ? inner.router.getMatch(parentMatchId) : void 0;
  if (inner.router.isShell()) {
    existingMatch.ssr = route.id === rootRouteId;
    return;
  }
  if (parentMatch?.ssr === false) {
    existingMatch.ssr = false;
    return;
  }
  const parentOverride = (tempSsr2) => {
    if (tempSsr2 === true && parentMatch?.ssr === "data-only") return "data-only";
    return tempSsr2;
  };
  const defaultSsr = inner.router.options.defaultSsr ?? true;
  if (route.options.ssr === void 0) {
    existingMatch.ssr = parentOverride(defaultSsr);
    return;
  }
  if (typeof route.options.ssr !== "function") {
    existingMatch.ssr = parentOverride(route.options.ssr);
    return;
  }
  const { search, params } = existingMatch;
  const ssrFnContext = {
    search: makeMaybe(search, existingMatch.searchError),
    params: makeMaybe(params, existingMatch.paramsError),
    location: inner.location,
    matches: inner.matches.map((match) => ({
      index: match.index,
      pathname: match.pathname,
      fullPath: match.fullPath,
      staticData: match.staticData,
      id: match.id,
      routeId: match.routeId,
      search: makeMaybe(match.search, match.searchError),
      params: makeMaybe(match.params, match.paramsError),
      ssr: match.ssr
    }))
  };
  const tempSsr = route.options.ssr(ssrFnContext);
  if (isPromise(tempSsr)) return tempSsr.then((ssr) => {
    existingMatch.ssr = parentOverride(ssr ?? defaultSsr);
  });
  existingMatch.ssr = parentOverride(tempSsr ?? defaultSsr);
};
const setupPendingTimeout = (inner, matchId, route, match) => {
  if (match._nonReactive.pendingTimeout !== void 0) return;
  const pendingMs = route.options.pendingMs ?? inner.router.options.defaultPendingMs;
  if (!!(inner.onReady && false)) {
    const pendingTimeout = setTimeout(() => {
      triggerOnReady(inner);
    }, pendingMs);
    match._nonReactive.pendingTimeout = pendingTimeout;
  }
};
const preBeforeLoadSetup = (inner, matchId, route) => {
  const existingMatch = inner.router.getMatch(matchId);
  if (!existingMatch._nonReactive.beforeLoadPromise && !existingMatch._nonReactive.loaderPromise) return;
  setupPendingTimeout(inner, matchId, route, existingMatch);
  const then = () => {
    const match = inner.router.getMatch(matchId);
    if (match.preload && (match.status === "redirected" || match.status === "notFound")) handleRedirectAndNotFound(inner, match, match.error);
  };
  return existingMatch._nonReactive.beforeLoadPromise ? existingMatch._nonReactive.beforeLoadPromise.then(then) : then();
};
const executeBeforeLoad = (inner, matchId, index, route) => {
  const match = inner.router.getMatch(matchId);
  let prevLoadPromise = match._nonReactive.loadPromise;
  match._nonReactive.loadPromise = createControlledPromise(() => {
    prevLoadPromise?.resolve();
    prevLoadPromise = void 0;
  });
  const { paramsError, searchError } = match;
  if (paramsError) handleSerialError(inner, index, paramsError, "PARSE_PARAMS");
  if (searchError) handleSerialError(inner, index, searchError, "VALIDATE_SEARCH");
  setupPendingTimeout(inner, matchId, route, match);
  const abortController = new AbortController();
  let isPending = false;
  const pending = () => {
    if (isPending) return;
    isPending = true;
    inner.updateMatch(matchId, (prev) => ({
      ...prev,
      isFetching: "beforeLoad",
      fetchCount: prev.fetchCount + 1,
      abortController
    }));
  };
  const resolve = () => {
    match._nonReactive.beforeLoadPromise?.resolve();
    match._nonReactive.beforeLoadPromise = void 0;
    inner.updateMatch(matchId, (prev) => ({
      ...prev,
      isFetching: false
    }));
  };
  if (!route.options.beforeLoad) {
    inner.router.batch(() => {
      pending();
      resolve();
    });
    return;
  }
  match._nonReactive.beforeLoadPromise = createControlledPromise();
  const context = {
    ...buildMatchContext(inner, index, false),
    ...match.__routeContext
  };
  const { search, params, cause } = match;
  const preload = resolvePreload(inner, matchId);
  const beforeLoadFnContext = {
    search,
    abortController,
    params,
    preload,
    context,
    location: inner.location,
    navigate: (opts) => inner.router.navigate({
      ...opts,
      _fromLocation: inner.location
    }),
    buildLocation: inner.router.buildLocation,
    cause: preload ? "preload" : cause,
    matches: inner.matches,
    routeId: route.id,
    ...inner.router.options.additionalContext
  };
  const updateContext = (beforeLoadContext2) => {
    if (beforeLoadContext2 === void 0) {
      inner.router.batch(() => {
        pending();
        resolve();
      });
      return;
    }
    if (isRedirect(beforeLoadContext2) || isNotFound(beforeLoadContext2)) {
      pending();
      handleSerialError(inner, index, beforeLoadContext2, "BEFORE_LOAD");
    }
    inner.router.batch(() => {
      pending();
      inner.updateMatch(matchId, (prev) => ({
        ...prev,
        __beforeLoadContext: beforeLoadContext2
      }));
      resolve();
    });
  };
  let beforeLoadContext;
  try {
    beforeLoadContext = route.options.beforeLoad(beforeLoadFnContext);
    if (isPromise(beforeLoadContext)) {
      pending();
      return beforeLoadContext.catch((err) => {
        handleSerialError(inner, index, err, "BEFORE_LOAD");
      }).then(updateContext);
    }
  } catch (err) {
    pending();
    handleSerialError(inner, index, err, "BEFORE_LOAD");
  }
  updateContext(beforeLoadContext);
};
const handleBeforeLoad = (inner, index) => {
  const { id: matchId, routeId } = inner.matches[index];
  const route = inner.router.looseRoutesById[routeId];
  const serverSsr = () => {
    {
      const maybePromise = isBeforeLoadSsr(inner, matchId, index, route);
      if (isPromise(maybePromise)) return maybePromise.then(queueExecution);
    }
    return queueExecution();
  };
  const execute = () => executeBeforeLoad(inner, matchId, index, route);
  const queueExecution = () => {
    if (shouldSkipLoader(inner, matchId)) return;
    const result = preBeforeLoadSetup(inner, matchId, route);
    return isPromise(result) ? result.then(execute) : execute();
  };
  return serverSsr();
};
const executeHead = (inner, matchId, route) => {
  const match = inner.router.getMatch(matchId);
  if (!match) return;
  if (!route.options.head && !route.options.scripts && !route.options.headers) return;
  const assetContext = {
    ssr: inner.router.options.ssr,
    matches: inner.matches,
    match,
    params: match.params,
    loaderData: match.loaderData
  };
  return Promise.all([
    route.options.head?.(assetContext),
    route.options.scripts?.(assetContext),
    route.options.headers?.(assetContext)
  ]).then(([headFnContent, scripts, headers]) => {
    return {
      meta: headFnContent?.meta,
      links: headFnContent?.links,
      headScripts: headFnContent?.scripts,
      headers,
      scripts,
      styles: headFnContent?.styles
    };
  });
};
const getLoaderContext = (inner, matchPromises, matchId, index, route) => {
  const parentMatchPromise = matchPromises[index - 1];
  const { params, loaderDeps, abortController, cause } = inner.router.getMatch(matchId);
  const context = buildMatchContext(inner, index);
  const preload = resolvePreload(inner, matchId);
  return {
    params,
    deps: loaderDeps,
    preload: !!preload,
    parentMatchPromise,
    abortController,
    context,
    location: inner.location,
    navigate: (opts) => inner.router.navigate({
      ...opts,
      _fromLocation: inner.location
    }),
    cause: preload ? "preload" : cause,
    route,
    ...inner.router.options.additionalContext
  };
};
const runLoader = async (inner, matchPromises, matchId, index, route) => {
  try {
    const match = inner.router.getMatch(matchId);
    try {
      if (!(isServer$1 ?? inner.router.isServer) || match.ssr === true) loadRouteChunk(route);
      const routeLoader = route.options.loader;
      const loader = typeof routeLoader === "function" ? routeLoader : routeLoader?.handler;
      const loaderResult = loader?.(getLoaderContext(inner, matchPromises, matchId, index, route));
      const loaderResultIsPromise = !!loader && isPromise(loaderResult);
      if (!!(loaderResultIsPromise || route._lazyPromise || route._componentsPromise || route.options.head || route.options.scripts || route.options.headers || match._nonReactive.minPendingPromise)) inner.updateMatch(matchId, (prev) => ({
        ...prev,
        isFetching: "loader"
      }));
      if (loader) {
        const loaderData = loaderResultIsPromise ? await loaderResult : loaderResult;
        handleRedirectAndNotFound(inner, inner.router.getMatch(matchId), loaderData);
        if (loaderData !== void 0) inner.updateMatch(matchId, (prev) => ({
          ...prev,
          loaderData
        }));
      }
      if (route._lazyPromise) await route._lazyPromise;
      const pendingPromise = match._nonReactive.minPendingPromise;
      if (pendingPromise) await pendingPromise;
      if (route._componentsPromise) await route._componentsPromise;
      inner.updateMatch(matchId, (prev) => ({
        ...prev,
        error: void 0,
        context: buildMatchContext(inner, index),
        status: "success",
        isFetching: false,
        updatedAt: Date.now()
      }));
    } catch (e) {
      let error = e;
      if (error?.name === "AbortError") {
        if (match.abortController.signal.aborted) {
          match._nonReactive.loaderPromise?.resolve();
          match._nonReactive.loaderPromise = void 0;
          return;
        }
        inner.updateMatch(matchId, (prev) => ({
          ...prev,
          status: prev.status === "pending" ? "success" : prev.status,
          isFetching: false,
          context: buildMatchContext(inner, index)
        }));
        return;
      }
      const pendingPromise = match._nonReactive.minPendingPromise;
      if (pendingPromise) await pendingPromise;
      if (isNotFound(e)) await route.options.notFoundComponent?.preload?.();
      handleRedirectAndNotFound(inner, inner.router.getMatch(matchId), e);
      try {
        route.options.onError?.(e);
      } catch (onErrorError) {
        error = onErrorError;
        handleRedirectAndNotFound(inner, inner.router.getMatch(matchId), onErrorError);
      }
      if (!isRedirect(error) && !isNotFound(error)) await loadRouteChunk(route, ["errorComponent"]);
      inner.updateMatch(matchId, (prev) => ({
        ...prev,
        error,
        context: buildMatchContext(inner, index),
        status: "error",
        isFetching: false
      }));
    }
  } catch (err) {
    const match = inner.router.getMatch(matchId);
    if (match) match._nonReactive.loaderPromise = void 0;
    handleRedirectAndNotFound(inner, match, err);
  }
};
const loadRouteMatch = async (inner, matchPromises, index) => {
  async function handleLoader(preload, prevMatch, previousRouteMatchId, match2, route2) {
    const age = Date.now() - prevMatch.updatedAt;
    const staleAge = preload ? route2.options.preloadStaleTime ?? inner.router.options.defaultPreloadStaleTime ?? 3e4 : route2.options.staleTime ?? inner.router.options.defaultStaleTime ?? 0;
    const shouldReloadOption = route2.options.shouldReload;
    const shouldReload = typeof shouldReloadOption === "function" ? shouldReloadOption(getLoaderContext(inner, matchPromises, matchId, index, route2)) : shouldReloadOption;
    const { status, invalid } = match2;
    const staleMatchShouldReload = age >= staleAge && (!!inner.forceStaleReload || match2.cause === "enter" || previousRouteMatchId !== void 0 && previousRouteMatchId !== match2.id);
    loaderShouldRunAsync = status === "success" && (invalid || (shouldReload ?? staleMatchShouldReload));
    if (preload && route2.options.preload === false) ;
    else if (loaderShouldRunAsync && !inner.sync && shouldReloadInBackground) {
      loaderIsRunningAsync = true;
      (async () => {
        try {
          await runLoader(inner, matchPromises, matchId, index, route2);
          const match3 = inner.router.getMatch(matchId);
          match3._nonReactive.loaderPromise?.resolve();
          match3._nonReactive.loadPromise?.resolve();
          match3._nonReactive.loaderPromise = void 0;
          match3._nonReactive.loadPromise = void 0;
        } catch (err) {
          if (isRedirect(err)) await inner.router.navigate(err.options);
        }
      })();
    } else if (status !== "success" || loaderShouldRunAsync) await runLoader(inner, matchPromises, matchId, index, route2);
    else syncMatchContext(inner, matchId, index);
  }
  const { id: matchId, routeId } = inner.matches[index];
  let loaderShouldRunAsync = false;
  let loaderIsRunningAsync = false;
  const route = inner.router.looseRoutesById[routeId];
  const routeLoader = route.options.loader;
  const shouldReloadInBackground = ((typeof routeLoader === "function" ? void 0 : routeLoader?.staleReloadMode) ?? inner.router.options.defaultStaleReloadMode) !== "blocking";
  if (shouldSkipLoader(inner, matchId)) {
    if (!inner.router.getMatch(matchId)) return inner.matches[index];
    syncMatchContext(inner, matchId, index);
    return inner.router.getMatch(matchId);
  } else {
    const prevMatch = inner.router.getMatch(matchId);
    const activeIdAtIndex = inner.router.stores.matchesId.get()[index];
    const previousRouteMatchId = (activeIdAtIndex && inner.router.stores.matchStores.get(activeIdAtIndex) || null)?.routeId === routeId ? activeIdAtIndex : inner.router.stores.matches.get().find((d) => d.routeId === routeId)?.id;
    const preload = resolvePreload(inner, matchId);
    if (prevMatch._nonReactive.loaderPromise) {
      if (prevMatch.status === "success" && !inner.sync && !prevMatch.preload && shouldReloadInBackground) return prevMatch;
      await prevMatch._nonReactive.loaderPromise;
      const match2 = inner.router.getMatch(matchId);
      const error = match2._nonReactive.error || match2.error;
      if (error) handleRedirectAndNotFound(inner, match2, error);
      if (match2.status === "pending") await handleLoader(preload, prevMatch, previousRouteMatchId, match2, route);
    } else {
      const nextPreload = preload && !inner.router.stores.matchStores.has(matchId);
      const match2 = inner.router.getMatch(matchId);
      match2._nonReactive.loaderPromise = createControlledPromise();
      if (nextPreload !== match2.preload) inner.updateMatch(matchId, (prev) => ({
        ...prev,
        preload: nextPreload
      }));
      await handleLoader(preload, prevMatch, previousRouteMatchId, match2, route);
    }
  }
  const match = inner.router.getMatch(matchId);
  if (!loaderIsRunningAsync) {
    match._nonReactive.loaderPromise?.resolve();
    match._nonReactive.loadPromise?.resolve();
    match._nonReactive.loadPromise = void 0;
  }
  clearTimeout(match._nonReactive.pendingTimeout);
  match._nonReactive.pendingTimeout = void 0;
  if (!loaderIsRunningAsync) match._nonReactive.loaderPromise = void 0;
  match._nonReactive.dehydrated = void 0;
  const nextIsFetching = loaderIsRunningAsync ? match.isFetching : false;
  if (nextIsFetching !== match.isFetching || match.invalid !== false) {
    inner.updateMatch(matchId, (prev) => ({
      ...prev,
      isFetching: nextIsFetching,
      invalid: false
    }));
    return inner.router.getMatch(matchId);
  } else return match;
};
async function loadMatches(arg) {
  const inner = arg;
  const matchPromises = [];
  let beforeLoadNotFound;
  for (let i = 0; i < inner.matches.length; i++) {
    try {
      const beforeLoad = handleBeforeLoad(inner, i);
      if (isPromise(beforeLoad)) await beforeLoad;
    } catch (err) {
      if (isRedirect(err)) throw err;
      if (isNotFound(err)) beforeLoadNotFound = err;
      else if (!inner.preload) throw err;
      break;
    }
    if (inner.serialError || inner.firstBadMatchIndex != null) break;
  }
  const baseMaxIndexExclusive = inner.firstBadMatchIndex ?? inner.matches.length;
  const boundaryIndex = beforeLoadNotFound && !inner.preload ? getNotFoundBoundaryIndex(inner, beforeLoadNotFound) : void 0;
  const maxIndexExclusive = beforeLoadNotFound && inner.preload ? 0 : boundaryIndex !== void 0 ? Math.min(boundaryIndex + 1, baseMaxIndexExclusive) : baseMaxIndexExclusive;
  let firstNotFound;
  let firstUnhandledRejection;
  for (let i = 0; i < maxIndexExclusive; i++) matchPromises.push(loadRouteMatch(inner, matchPromises, i));
  try {
    await Promise.all(matchPromises);
  } catch {
    const settled = await Promise.allSettled(matchPromises);
    for (const result of settled) {
      if (result.status !== "rejected") continue;
      const reason = result.reason;
      if (isRedirect(reason)) throw reason;
      if (isNotFound(reason)) firstNotFound ??= reason;
      else firstUnhandledRejection ??= reason;
    }
    if (firstUnhandledRejection !== void 0) throw firstUnhandledRejection;
  }
  const notFoundToThrow = firstNotFound ?? (beforeLoadNotFound && !inner.preload ? beforeLoadNotFound : void 0);
  let headMaxIndex = inner.firstBadMatchIndex !== void 0 ? inner.firstBadMatchIndex : inner.matches.length - 1;
  if (!notFoundToThrow && beforeLoadNotFound && inner.preload) return inner.matches;
  if (notFoundToThrow) {
    const renderedBoundaryIndex = getNotFoundBoundaryIndex(inner, notFoundToThrow);
    if (renderedBoundaryIndex === void 0) {
      invariant();
    }
    const boundaryMatch = inner.matches[renderedBoundaryIndex];
    const boundaryRoute = inner.router.looseRoutesById[boundaryMatch.routeId];
    const defaultNotFoundComponent = inner.router.options?.defaultNotFoundComponent;
    if (!boundaryRoute.options.notFoundComponent && defaultNotFoundComponent) boundaryRoute.options.notFoundComponent = defaultNotFoundComponent;
    notFoundToThrow.routeId = boundaryMatch.routeId;
    const boundaryIsRoot = boundaryMatch.routeId === inner.router.routeTree.id;
    inner.updateMatch(boundaryMatch.id, (prev) => ({
      ...prev,
      ...boundaryIsRoot ? {
        status: "success",
        globalNotFound: true,
        error: void 0
      } : {
        status: "notFound",
        error: notFoundToThrow
      },
      isFetching: false
    }));
    headMaxIndex = renderedBoundaryIndex;
    await loadRouteChunk(boundaryRoute, ["notFoundComponent"]);
  } else if (!inner.preload) {
    const rootMatch = inner.matches[0];
    if (!rootMatch.globalNotFound) {
      if (inner.router.getMatch(rootMatch.id)?.globalNotFound) inner.updateMatch(rootMatch.id, (prev) => ({
        ...prev,
        globalNotFound: false,
        error: void 0
      }));
    }
  }
  if (inner.serialError && inner.firstBadMatchIndex !== void 0) {
    const errorRoute = inner.router.looseRoutesById[inner.matches[inner.firstBadMatchIndex].routeId];
    await loadRouteChunk(errorRoute, ["errorComponent"]);
  }
  for (let i = 0; i <= headMaxIndex; i++) {
    const { id: matchId, routeId } = inner.matches[i];
    const route = inner.router.looseRoutesById[routeId];
    try {
      const headResult = executeHead(inner, matchId, route);
      if (headResult) {
        const head = await headResult;
        inner.updateMatch(matchId, (prev) => ({
          ...prev,
          ...head
        }));
      }
    } catch (err) {
      console.error(`Error executing head for route ${routeId}:`, err);
    }
  }
  const readyPromise = triggerOnReady(inner);
  if (isPromise(readyPromise)) await readyPromise;
  if (notFoundToThrow) throw notFoundToThrow;
  if (inner.serialError && !inner.preload && !inner.onReady) throw inner.serialError;
  return inner.matches;
}
function preloadRouteComponents(route, componentTypesToLoad) {
  const preloads = componentTypesToLoad.map((type) => route.options[type]?.preload?.()).filter(Boolean);
  if (preloads.length === 0) return void 0;
  return Promise.all(preloads);
}
function loadRouteChunk(route, componentTypesToLoad = componentTypes) {
  if (!route._lazyLoaded && route._lazyPromise === void 0) if (route.lazyFn) route._lazyPromise = route.lazyFn().then((lazyRoute) => {
    const { id: _id, ...options } = lazyRoute.options;
    Object.assign(route.options, options);
    route._lazyLoaded = true;
    route._lazyPromise = void 0;
  });
  else route._lazyLoaded = true;
  const runAfterLazy = () => route._componentsLoaded ? void 0 : componentTypesToLoad === componentTypes ? (() => {
    if (route._componentsPromise === void 0) {
      const componentsPromise = preloadRouteComponents(route, componentTypes);
      if (componentsPromise) route._componentsPromise = componentsPromise.then(() => {
        route._componentsLoaded = true;
        route._componentsPromise = void 0;
      });
      else route._componentsLoaded = true;
    }
    return route._componentsPromise;
  })() : preloadRouteComponents(route, componentTypesToLoad);
  return route._lazyPromise ? route._lazyPromise.then(runAfterLazy) : runAfterLazy();
}
function makeMaybe(value, error) {
  if (error) return {
    status: "error",
    error
  };
  return {
    status: "success",
    value
  };
}
function routeNeedsPreload(route) {
  for (const componentType of componentTypes) if (route.options[componentType]?.preload) return true;
  return false;
}
const componentTypes = [
  "component",
  "errorComponent",
  "pendingComponent",
  "notFoundComponent"
];
function createNonReactiveMutableStore(initialValue) {
  let value = initialValue;
  return {
    get() {
      return value;
    },
    set(nextOrUpdater) {
      value = functionalUpdate$1(nextOrUpdater, value);
    }
  };
}
function createNonReactiveReadonlyStore(read) {
  return { get() {
    return read();
  } };
}
function createRouterStores(initialState, config) {
  const { createMutableStore, createReadonlyStore, batch, init } = config;
  const matchStores = /* @__PURE__ */ new Map();
  const pendingMatchStores = /* @__PURE__ */ new Map();
  const cachedMatchStores = /* @__PURE__ */ new Map();
  const status = createMutableStore(initialState.status);
  const loadedAt = createMutableStore(initialState.loadedAt);
  const isLoading = createMutableStore(initialState.isLoading);
  const isTransitioning = createMutableStore(initialState.isTransitioning);
  const location = createMutableStore(initialState.location);
  const resolvedLocation = createMutableStore(initialState.resolvedLocation);
  const statusCode = createMutableStore(initialState.statusCode);
  const redirect2 = createMutableStore(initialState.redirect);
  const matchesId = createMutableStore([]);
  const pendingIds = createMutableStore([]);
  const cachedIds = createMutableStore([]);
  const matches = createReadonlyStore(() => readPoolMatches(matchStores, matchesId.get()));
  const pendingMatches = createReadonlyStore(() => readPoolMatches(pendingMatchStores, pendingIds.get()));
  const cachedMatches = createReadonlyStore(() => readPoolMatches(cachedMatchStores, cachedIds.get()));
  const firstId = createReadonlyStore(() => matchesId.get()[0]);
  const hasPending = createReadonlyStore(() => matchesId.get().some((matchId) => {
    return matchStores.get(matchId)?.get().status === "pending";
  }));
  const matchRouteDeps = createReadonlyStore(() => ({
    locationHref: location.get().href,
    resolvedLocationHref: resolvedLocation.get()?.href,
    status: status.get()
  }));
  const __store = createReadonlyStore(() => ({
    status: status.get(),
    loadedAt: loadedAt.get(),
    isLoading: isLoading.get(),
    isTransitioning: isTransitioning.get(),
    matches: matches.get(),
    location: location.get(),
    resolvedLocation: resolvedLocation.get(),
    statusCode: statusCode.get(),
    redirect: redirect2.get()
  }));
  const matchStoreByRouteIdCache = createLRUCache(64);
  function getRouteMatchStore(routeId) {
    let cached = matchStoreByRouteIdCache.get(routeId);
    if (!cached) {
      cached = createReadonlyStore(() => {
        const ids = matchesId.get();
        for (const id of ids) {
          const matchStore = matchStores.get(id);
          if (matchStore && matchStore.routeId === routeId) return matchStore.get();
        }
      });
      matchStoreByRouteIdCache.set(routeId, cached);
    }
    return cached;
  }
  const store = {
    status,
    loadedAt,
    isLoading,
    isTransitioning,
    location,
    resolvedLocation,
    statusCode,
    redirect: redirect2,
    matchesId,
    pendingIds,
    cachedIds,
    matches,
    pendingMatches,
    cachedMatches,
    firstId,
    hasPending,
    matchRouteDeps,
    matchStores,
    pendingMatchStores,
    cachedMatchStores,
    __store,
    getRouteMatchStore,
    setMatches,
    setPending,
    setCached
  };
  setMatches(initialState.matches);
  init?.(store);
  function setMatches(nextMatches) {
    reconcileMatchPool(nextMatches, matchStores, matchesId, createMutableStore, batch);
  }
  function setPending(nextMatches) {
    reconcileMatchPool(nextMatches, pendingMatchStores, pendingIds, createMutableStore, batch);
  }
  function setCached(nextMatches) {
    reconcileMatchPool(nextMatches, cachedMatchStores, cachedIds, createMutableStore, batch);
  }
  return store;
}
function readPoolMatches(pool, ids) {
  const matches = [];
  for (const id of ids) {
    const matchStore = pool.get(id);
    if (matchStore) matches.push(matchStore.get());
  }
  return matches;
}
function reconcileMatchPool(nextMatches, pool, idStore, createMutableStore, batch) {
  const nextIds = nextMatches.map((d) => d.id);
  const nextIdSet = new Set(nextIds);
  batch(() => {
    for (const id of pool.keys()) if (!nextIdSet.has(id)) pool.delete(id);
    for (const nextMatch of nextMatches) {
      const existing = pool.get(nextMatch.id);
      if (!existing) {
        const matchStore = createMutableStore(nextMatch);
        matchStore.routeId = nextMatch.routeId;
        pool.set(nextMatch.id, matchStore);
        continue;
      }
      existing.routeId = nextMatch.routeId;
      if (existing.get() !== nextMatch) existing.set(nextMatch);
    }
    if (!arraysEqual(idStore.get(), nextIds)) idStore.set(nextIds);
  });
}
function getLocationChangeInfo(location, resolvedLocation) {
  const fromLocation = resolvedLocation;
  const toLocation = location;
  return {
    fromLocation,
    toLocation,
    pathChanged: fromLocation?.pathname !== toLocation.pathname,
    hrefChanged: fromLocation?.href !== toLocation.href,
    hashChanged: fromLocation?.hash !== toLocation.hash
  };
}
const locationHistoryActions = /* @__PURE__ */ new WeakMap();
var RouterCore = class {
  /**
  * @deprecated Use the `createRouter` function instead
  */
  constructor(options, getStoreConfig) {
    this.tempLocationKey = `${Math.round(Math.random() * 1e7)}`;
    this.resetNextScroll = true;
    this.shouldViewTransition = void 0;
    this.isViewTransitionTypesSupported = void 0;
    this.subscribers = /* @__PURE__ */ new Set();
    this.isScrollRestoring = false;
    this.isScrollRestorationSetup = false;
    this.routeBranchCache = /* @__PURE__ */ new WeakMap();
    this.startTransition = (fn) => fn();
    this.update = (newOptions) => {
      const prevOptions = this.options;
      const prevBasepath = this.basepath ?? prevOptions?.basepath ?? "/";
      const basepathWasUnset = this.basepath === void 0;
      const prevRewriteOption = prevOptions?.rewrite;
      this.options = {
        ...prevOptions,
        ...newOptions
      };
      this.isServer = this.options.isServer ?? typeof document === "undefined";
      this.protocolAllowlist = new Set(this.options.protocolAllowlist);
      if (this.options.pathParamsAllowedCharacters) this.pathParamsDecoder = compileDecodeCharMap(this.options.pathParamsAllowedCharacters);
      if (!this.history || this.options.history && this.options.history !== this.history) if (!this.options.history) ;
      else this.history = this.options.history;
      this.origin = this.options.origin;
      if (!this.origin) this.origin = "http://localhost";
      if (this.history) this.updateLatestLocation();
      if (this.options.routeTree !== this.routeTree) {
        this.routeTree = this.options.routeTree;
        let processRouteTreeResult;
        if (globalThis.__TSR_CACHE__ && globalThis.__TSR_CACHE__.routeTree === this.routeTree) {
          const cached = globalThis.__TSR_CACHE__;
          this.resolvePathCache = cached.resolvePathCache;
          processRouteTreeResult = cached.processRouteTreeResult;
        } else {
          this.resolvePathCache = createLRUCache(1e3);
          processRouteTreeResult = this.buildRouteTree();
          if (globalThis.__TSR_CACHE__ === void 0) globalThis.__TSR_CACHE__ = {
            routeTree: this.routeTree,
            processRouteTreeResult,
            resolvePathCache: this.resolvePathCache
          };
        }
        this.setRoutes(processRouteTreeResult);
      }
      if (!this.stores && this.latestLocation) {
        const config = this.getStoreConfig(this);
        this.batch = config.batch;
        this.stores = createRouterStores(getInitialRouterState(this.latestLocation), config);
      }
      let needsLocationUpdate = false;
      const nextBasepath = this.options.basepath ?? "/";
      const nextRewriteOption = this.options.rewrite;
      if (basepathWasUnset || prevBasepath !== nextBasepath || prevRewriteOption !== nextRewriteOption) {
        this.basepath = nextBasepath;
        const rewrites = [];
        const trimmed = trimPath(nextBasepath);
        if (trimmed && trimmed !== "/") rewrites.push(rewriteBasepath({ basepath: nextBasepath }));
        if (nextRewriteOption) rewrites.push(nextRewriteOption);
        this.rewrite = rewrites.length === 0 ? void 0 : rewrites.length === 1 ? rewrites[0] : composeRewrites(rewrites);
        if (this.history) this.updateLatestLocation();
        needsLocationUpdate = true;
      }
      if (needsLocationUpdate && this.stores) this.stores.location.set(this.latestLocation);
      if (typeof window !== "undefined" && "CSS" in window && typeof window.CSS?.supports === "function") this.isViewTransitionTypesSupported = window.CSS.supports("selector(:active-view-transition-type(a))");
    };
    this.updateLatestLocation = () => {
      this.latestLocation = this.parseLocation(this.history.location, this.latestLocation);
    };
    this.buildRouteTree = () => {
      const result = processRouteTree(this.routeTree, this.options.caseSensitive, (route, i) => {
        route.init({ originalIndex: i });
      });
      if (this.options.routeMasks) processRouteMasks(this.options.routeMasks, result.processedTree);
      return result;
    };
    this.subscribe = (eventType, fn) => {
      const listener = {
        eventType,
        fn
      };
      this.subscribers.add(listener);
      return () => {
        this.subscribers.delete(listener);
      };
    };
    this.emit = (routerEvent) => {
      this.subscribers.forEach((listener) => {
        if (listener.eventType === routerEvent.type) listener.fn(routerEvent);
      });
    };
    this.parseLocation = (locationToParse, previousLocation) => {
      const parse = ({ pathname, search, hash, href, state }) => {
        if (!this.rewrite && !/[ \x00-\x1f\x7f\u0080-\uffff]/.test(pathname)) {
          const parsedSearch2 = this.options.parseSearch(search);
          const searchStr2 = this.options.stringifySearch(parsedSearch2);
          return {
            href: pathname + searchStr2 + hash,
            publicHref: pathname + searchStr2 + hash,
            pathname: decodePath(pathname).path,
            external: false,
            searchStr: searchStr2,
            search: nullReplaceEqualDeep(previousLocation?.search, parsedSearch2),
            hash: decodePath(hash.slice(1)).path,
            state: replaceEqualDeep$1(previousLocation?.state, state)
          };
        }
        const fullUrl = new URL(href, this.origin);
        const url = executeRewriteInput(this.rewrite, fullUrl);
        const parsedSearch = this.options.parseSearch(url.search);
        const searchStr = this.options.stringifySearch(parsedSearch);
        url.search = searchStr;
        return {
          href: url.href.replace(url.origin, ""),
          publicHref: href,
          pathname: decodePath(url.pathname).path,
          external: !!this.rewrite && url.origin !== this.origin,
          searchStr,
          search: nullReplaceEqualDeep(previousLocation?.search, parsedSearch),
          hash: decodePath(url.hash.slice(1)).path,
          state: replaceEqualDeep$1(previousLocation?.state, state)
        };
      };
      const location = parse(locationToParse);
      const { __tempLocation, __tempKey } = location.state;
      if (__tempLocation && (!__tempKey || __tempKey === this.tempLocationKey)) {
        const parsedTempLocation = parse(__tempLocation);
        parsedTempLocation.state.key = location.state.key;
        parsedTempLocation.state.__TSR_key = location.state.__TSR_key;
        delete parsedTempLocation.state.__tempLocation;
        return {
          ...parsedTempLocation,
          maskedLocation: location
        };
      }
      return location;
    };
    this.resolvePathWithBase = (from, path) => {
      return resolvePath({
        base: from,
        to: path.includes("//") ? cleanPath(path) : path,
        trailingSlash: this.options.trailingSlash,
        cache: this.resolvePathCache
      });
    };
    this.matchRoutes = (pathnameOrNext, locationSearchOrOpts, opts) => {
      if (typeof pathnameOrNext === "string") return this.matchRoutesInternal({
        pathname: pathnameOrNext,
        search: locationSearchOrOpts
      }, opts);
      return this.matchRoutesInternal(pathnameOrNext, locationSearchOrOpts);
    };
    this.getMatchedRoutes = (pathname) => {
      return getMatchedRoutes({
        pathname,
        routesById: this.routesById,
        processedTree: this.processedTree
      });
    };
    this.cancelMatch = (id) => {
      const match = this.getMatch(id);
      if (!match) return;
      match.abortController.abort();
      clearTimeout(match._nonReactive.pendingTimeout);
      match._nonReactive.pendingTimeout = void 0;
    };
    this.cancelMatches = () => {
      this.stores.pendingIds.get().forEach((matchId) => {
        this.cancelMatch(matchId);
      });
      this.stores.matchesId.get().forEach((matchId) => {
        if (this.stores.pendingMatchStores.has(matchId)) return;
        const match = this.stores.matchStores.get(matchId)?.get();
        if (!match) return;
        if (match.status === "pending" || match.isFetching === "loader") this.cancelMatch(matchId);
      });
    };
    this.buildLocation = (opts) => {
      const build = (dest = {}) => {
        const currentLocation = dest._fromLocation || this.pendingBuiltLocation || this.latestLocation;
        const lightweightResult = this.matchRoutesLightweight(currentLocation);
        if (dest.from && false) ;
        const defaultedFromPath = dest.unsafeRelative === "path" ? currentLocation.pathname : dest.from ?? lightweightResult.fullPath;
        const destTo = dest.to ? `${dest.to}` : void 0;
        const fromSearch = lightweightResult.search;
        const fromParams = Object.assign(/* @__PURE__ */ Object.create(null), lightweightResult.params);
        const sourcePath = destTo?.charCodeAt(0) === 47 ? "/" : this.resolvePathWithBase(defaultedFromPath, ".");
        const nextTo = destTo ? this.resolvePathWithBase(sourcePath, destTo) : sourcePath;
        const nextParams = dest.params === false || dest.params === null ? /* @__PURE__ */ Object.create(null) : (dest.params ?? true) === true ? fromParams : Object.assign(fromParams, functionalUpdate$1(dest.params, fromParams));
        const destRoute = this.routesByPath[trimPathRight(nextTo)];
        let destRoutes;
        if (destRoute) destRoutes = this.getRouteBranch(destRoute);
        else if (nextTo.includes("$")) destRoutes = [];
        else {
          const destMatchResult = this.getMatchedRoutes(nextTo);
          destRoutes = destMatchResult.matchedRoutes;
          if (this.options.notFoundRoute && (!destMatchResult.foundRoute || destMatchResult.foundRoute.path !== "/" && destMatchResult.routeParams["**"])) destRoutes = [...destRoutes, this.options.notFoundRoute];
        }
        if (destRoutes.length && hasKeys(nextParams)) for (const route of destRoutes) {
          const fn = route.options.params?.stringify ?? route.options.stringifyParams;
          if (fn) try {
            Object.assign(nextParams, fn(nextParams));
          } catch {
          }
        }
        const nextPathname = opts.leaveParams ? nextTo : decodePath(interpolatePath({
          path: nextTo,
          params: nextParams,
          decoder: this.pathParamsDecoder,
          server: this.isServer
        }).interpolatedPath).path;
        let nextSearch = fromSearch;
        if (opts._includeValidateSearch && this.options.search?.strict) {
          const validatedSearch = {};
          destRoutes.forEach((route) => {
            if (route.options.validateSearch) try {
              Object.assign(validatedSearch, validateSearch(route.options.validateSearch, {
                ...validatedSearch,
                ...nextSearch
              }));
            } catch {
            }
          });
          nextSearch = validatedSearch;
        }
        nextSearch = applySearchMiddleware({
          search: nextSearch,
          dest,
          destRoutes,
          _includeValidateSearch: opts._includeValidateSearch
        });
        nextSearch = nullReplaceEqualDeep(fromSearch, nextSearch);
        const searchStr = this.options.stringifySearch(nextSearch);
        const hash = dest.hash === true ? currentLocation.hash : dest.hash ? functionalUpdate$1(dest.hash, currentLocation.hash) : void 0;
        const hashStr = hash ? `#${hash}` : "";
        let nextState = dest.state === true ? currentLocation.state : dest.state ? functionalUpdate$1(dest.state, currentLocation.state) : {};
        nextState = replaceEqualDeep$1(currentLocation.state, nextState);
        const fullPath = `${nextPathname}${searchStr}${hashStr}`;
        let href;
        let publicHref;
        let external = false;
        if (this.rewrite) {
          const url = new URL(fullPath, this.origin);
          const rewrittenUrl = executeRewriteOutput(this.rewrite, url);
          href = url.href.replace(url.origin, "");
          if (rewrittenUrl.origin !== this.origin) {
            publicHref = rewrittenUrl.href;
            external = true;
          } else publicHref = rewrittenUrl.pathname + rewrittenUrl.search + rewrittenUrl.hash;
        } else {
          href = encodePathLikeUrl(fullPath);
          publicHref = href;
        }
        return {
          publicHref,
          href,
          pathname: nextPathname,
          search: nextSearch,
          searchStr,
          state: nextState,
          hash: hash ?? "",
          external,
          unmaskOnReload: dest.unmaskOnReload
        };
      };
      const buildWithMatches = (dest = {}, maskedDest) => {
        const next = build(dest);
        let maskedNext = maskedDest ? build(maskedDest) : void 0;
        if (!maskedNext) {
          const params = /* @__PURE__ */ Object.create(null);
          if (this.options.routeMasks) {
            const match = findFlatMatch(next.pathname, this.processedTree);
            if (match) {
              Object.assign(params, match.rawParams);
              const { from: _from, params: maskParams, ...maskProps } = match.route;
              const nextParams = maskParams === false || maskParams === null ? /* @__PURE__ */ Object.create(null) : (maskParams ?? true) === true ? params : Object.assign(params, functionalUpdate$1(maskParams, params));
              maskedDest = {
                from: opts.from,
                ...maskProps,
                params: nextParams
              };
              maskedNext = build(maskedDest);
            }
          }
        }
        if (maskedNext) next.maskedLocation = maskedNext;
        return next;
      };
      if (opts.mask) return buildWithMatches(opts, {
        from: opts.from,
        ...opts.mask
      });
      return buildWithMatches(opts);
    };
    this.commitLocation = async ({ viewTransition, ignoreBlocker, ...next }) => {
      let historyAction;
      const isSameState = () => {
        const ignoredProps = [
          "key",
          "__TSR_key",
          "__TSR_index",
          "__hashScrollIntoViewOptions"
        ];
        ignoredProps.forEach((prop) => {
          next.state[prop] = this.latestLocation.state[prop];
        });
        const isEqual = deepEqual(next.state, this.latestLocation.state);
        ignoredProps.forEach((prop) => {
          delete next.state[prop];
        });
        return isEqual;
      };
      const isSameUrl = trimPathRight(this.latestLocation.href) === trimPathRight(next.href);
      let previousCommitPromise = this.commitLocationPromise;
      this.commitLocationPromise = createControlledPromise(() => {
        previousCommitPromise?.resolve();
        previousCommitPromise = void 0;
      });
      if (isSameUrl && isSameState()) this.load();
      else {
        let { maskedLocation, hashScrollIntoView, ...nextHistory } = next;
        if (maskedLocation) {
          nextHistory = {
            ...maskedLocation,
            state: {
              ...maskedLocation.state,
              __tempKey: void 0,
              __tempLocation: {
                ...nextHistory,
                search: nextHistory.searchStr,
                state: {
                  ...nextHistory.state,
                  __tempKey: void 0,
                  __tempLocation: void 0,
                  __TSR_key: void 0,
                  key: void 0
                }
              }
            }
          };
          if (nextHistory.unmaskOnReload ?? this.options.unmaskOnReload ?? false) nextHistory.state.__tempKey = this.tempLocationKey;
        }
        nextHistory.state.__hashScrollIntoViewOptions = hashScrollIntoView ?? this.options.defaultHashScrollIntoView ?? true;
        this.shouldViewTransition = viewTransition;
        historyAction = next.replace ? "REPLACE" : "PUSH";
        this.history[historyAction === "REPLACE" ? "replace" : "push"](nextHistory.publicHref, nextHistory.state, { ignoreBlocker });
      }
      this.resetNextScroll = next.resetScroll ?? true;
      if (!this.history.subscribers.size) this.load(historyAction ? { action: { type: historyAction } } : void 0);
      return this.commitLocationPromise;
    };
    this.buildAndCommitLocation = ({ replace, resetScroll, hashScrollIntoView, viewTransition, ignoreBlocker, href, ...rest } = {}) => {
      if (href) {
        const currentIndex = this.history.location.state.__TSR_index;
        const parsed = parseHref(href, { __TSR_index: replace ? currentIndex : currentIndex + 1 });
        const hrefUrl = new URL(parsed.pathname, this.origin);
        rest.to = executeRewriteInput(this.rewrite, hrefUrl).pathname;
        rest.search = this.options.parseSearch(parsed.search);
        rest.hash = parsed.hash.slice(1);
      }
      const location = this.buildLocation({
        ...rest,
        _includeValidateSearch: true
      });
      this.pendingBuiltLocation = location;
      const commitPromise = this.commitLocation({
        ...location,
        viewTransition,
        replace,
        resetScroll,
        hashScrollIntoView,
        ignoreBlocker
      });
      Promise.resolve().then(() => {
        if (this.pendingBuiltLocation === location) this.pendingBuiltLocation = void 0;
      });
      return commitPromise;
    };
    this.navigate = async ({ to, reloadDocument, href, publicHref, ...rest }) => {
      let hrefIsUrl = false;
      if (href) try {
        new URL(`${href}`);
        hrefIsUrl = true;
      } catch {
      }
      if (hrefIsUrl && !reloadDocument) reloadDocument = true;
      if (reloadDocument) {
        if (to !== void 0 || !href) {
          const location = this.buildLocation({
            to,
            ...rest
          });
          href = href ?? location.publicHref;
          publicHref = publicHref ?? location.publicHref;
        }
        const reloadHref = !hrefIsUrl && publicHref ? publicHref : href;
        if (isDangerousProtocol(reloadHref, this.protocolAllowlist)) {
          return Promise.resolve();
        }
        if (!rest.ignoreBlocker) {
          const blockers = this.history.getBlockers?.() ?? [];
          for (const blocker of blockers) if (blocker?.blockerFn) {
            if (await blocker.blockerFn({
              currentLocation: this.latestLocation,
              nextLocation: this.latestLocation,
              action: "PUSH"
            })) return Promise.resolve();
          }
        }
        if (rest.replace) window.location.replace(reloadHref);
        else window.location.href = reloadHref;
        return Promise.resolve();
      }
      return this.buildAndCommitLocation({
        ...rest,
        href,
        to,
        _isNavigate: true
      });
    };
    this.beforeLoad = () => {
      this.cancelMatches();
      this.updateLatestLocation();
      {
        const nextLocation = this.buildLocation({
          to: this.latestLocation.pathname,
          search: true,
          params: true,
          hash: true,
          state: true,
          _includeValidateSearch: true
        });
        if (this.latestLocation.publicHref !== nextLocation.publicHref) {
          const href = this.getParsedLocationHref(nextLocation);
          if (nextLocation.external) throw redirect({ href });
          else throw redirect({
            href,
            _builtLocation: nextLocation
          });
        }
      }
      const pendingMatches = this.matchRoutes(this.latestLocation);
      const nextCachedMatches = this.stores.cachedMatches.get().filter((d) => !pendingMatches.some((e) => e.id === d.id));
      this.batch(() => {
        this.stores.status.set("pending");
        this.stores.statusCode.set(200);
        this.stores.isLoading.set(true);
        this.stores.location.set(this.latestLocation);
        this.stores.setPending(pendingMatches);
        this.stores.setCached(nextCachedMatches);
      });
    };
    this.load = async (opts) => {
      const historyAction = opts?.action?.type;
      let redirect2;
      let notFound2;
      let loadPromise;
      const previousLocation = this.stores.resolvedLocation.get() ?? this.stores.location.get();
      loadPromise = new Promise((resolve) => {
        this.startTransition(async () => {
          try {
            this.beforeLoad();
            if (historyAction) locationHistoryActions.set(this.latestLocation, historyAction);
            else locationHistoryActions.delete(this.latestLocation);
            const next = this.latestLocation;
            const locationChangeInfo = getLocationChangeInfo(next, this.stores.resolvedLocation.get());
            if (!this.stores.redirect.get()) this.emit({
              type: "onBeforeNavigate",
              ...locationChangeInfo
            });
            this.emit({
              type: "onBeforeLoad",
              ...locationChangeInfo
            });
            await loadMatches({
              router: this,
              sync: opts?.sync,
              forceStaleReload: previousLocation.href === next.href,
              matches: this.stores.pendingMatches.get(),
              location: next,
              updateMatch: this.updateMatch,
              onReady: async () => {
                this.startTransition(() => {
                  this.startViewTransition(async () => {
                    let exitingMatches = null;
                    let hookExitingMatches = null;
                    let hookEnteringMatches = null;
                    let hookStayingMatches = null;
                    this.batch(() => {
                      const pendingMatches = this.stores.pendingMatches.get();
                      const mountPending = pendingMatches.length;
                      const currentMatches = this.stores.matches.get();
                      exitingMatches = mountPending ? currentMatches.filter((match) => !this.stores.pendingMatchStores.has(match.id)) : null;
                      const pendingRouteIds = /* @__PURE__ */ new Set();
                      for (const s of this.stores.pendingMatchStores.values()) if (s.routeId) pendingRouteIds.add(s.routeId);
                      const activeRouteIds = /* @__PURE__ */ new Set();
                      for (const s of this.stores.matchStores.values()) if (s.routeId) activeRouteIds.add(s.routeId);
                      hookExitingMatches = mountPending ? currentMatches.filter((match) => !pendingRouteIds.has(match.routeId)) : null;
                      hookEnteringMatches = mountPending ? pendingMatches.filter((match) => !activeRouteIds.has(match.routeId)) : null;
                      hookStayingMatches = mountPending ? pendingMatches.filter((match) => activeRouteIds.has(match.routeId)) : currentMatches;
                      this.stores.isLoading.set(false);
                      this.stores.loadedAt.set(Date.now());
                      if (mountPending) {
                        this.stores.setMatches(pendingMatches);
                        this.stores.setPending([]);
                        this.stores.setCached([...this.stores.cachedMatches.get(), ...exitingMatches.filter((d) => d.status !== "error" && d.status !== "notFound" && d.status !== "redirected")]);
                        this.clearExpiredCache();
                      }
                    });
                    for (const [matches, hook] of [
                      [hookExitingMatches, "onLeave"],
                      [hookEnteringMatches, "onEnter"],
                      [hookStayingMatches, "onStay"]
                    ]) {
                      if (!matches) continue;
                      for (const match of matches) this.looseRoutesById[match.routeId].options[hook]?.(match);
                    }
                  });
                });
              }
            });
          } catch (err) {
            if (isRedirect(err)) {
              redirect2 = err;
            } else if (isNotFound(err)) notFound2 = err;
            const nextStatusCode = redirect2 ? redirect2.status : notFound2 ? 404 : this.stores.matches.get().some((d) => d.status === "error") ? 500 : 200;
            this.batch(() => {
              this.stores.statusCode.set(nextStatusCode);
              this.stores.redirect.set(redirect2);
            });
          }
          if (this.latestLoadPromise === loadPromise) {
            this.commitLocationPromise?.resolve();
            this.latestLoadPromise = void 0;
            this.commitLocationPromise = void 0;
          }
          resolve();
        });
      });
      this.latestLoadPromise = loadPromise;
      await loadPromise;
      while (this.latestLoadPromise && loadPromise !== this.latestLoadPromise) await this.latestLoadPromise;
      let newStatusCode = void 0;
      if (this.hasNotFoundMatch()) newStatusCode = 404;
      else if (this.stores.matches.get().some((d) => d.status === "error")) newStatusCode = 500;
      if (newStatusCode !== void 0) this.stores.statusCode.set(newStatusCode);
    };
    this.startViewTransition = (fn) => {
      const shouldViewTransition = this.shouldViewTransition ?? this.options.defaultViewTransition;
      this.shouldViewTransition = void 0;
      if (shouldViewTransition && typeof document !== "undefined" && "startViewTransition" in document && typeof document.startViewTransition === "function") {
        let startViewTransitionParams;
        if (typeof shouldViewTransition === "object" && this.isViewTransitionTypesSupported) {
          const next = this.latestLocation;
          const prevLocation = this.stores.resolvedLocation.get();
          const resolvedViewTransitionTypes = typeof shouldViewTransition.types === "function" ? shouldViewTransition.types(getLocationChangeInfo(next, prevLocation)) : shouldViewTransition.types;
          if (resolvedViewTransitionTypes === false) {
            fn();
            return;
          }
          startViewTransitionParams = {
            update: fn,
            types: resolvedViewTransitionTypes
          };
        } else startViewTransitionParams = fn;
        document.startViewTransition(startViewTransitionParams);
      } else fn();
    };
    this.updateMatch = (id, updater) => {
      this.startTransition(() => {
        const pendingMatch = this.stores.pendingMatchStores.get(id);
        if (pendingMatch) {
          pendingMatch.set(updater);
          return;
        }
        const activeMatch = this.stores.matchStores.get(id);
        if (activeMatch) {
          activeMatch.set(updater);
          return;
        }
        const cachedMatch = this.stores.cachedMatchStores.get(id);
        if (cachedMatch) {
          const next = updater(cachedMatch.get());
          if (next.status === "redirected") {
            if (this.stores.cachedMatchStores.delete(id)) this.stores.cachedIds.set((prev) => prev.filter((matchId) => matchId !== id));
          } else cachedMatch.set(next);
        }
      });
    };
    this.getMatch = (matchId) => {
      return this.stores.cachedMatchStores.get(matchId)?.get() ?? this.stores.pendingMatchStores.get(matchId)?.get() ?? this.stores.matchStores.get(matchId)?.get();
    };
    this.invalidate = (opts) => {
      const invalidate = (d) => {
        if (opts?.filter?.(d) ?? true) return {
          ...d,
          invalid: true,
          ...opts?.forcePending || d.status === "error" || d.status === "notFound" ? {
            status: "pending",
            error: void 0
          } : void 0
        };
        return d;
      };
      this.batch(() => {
        this.stores.setMatches(this.stores.matches.get().map(invalidate));
        this.stores.setCached(this.stores.cachedMatches.get().map(invalidate));
        this.stores.setPending(this.stores.pendingMatches.get().map(invalidate));
      });
      this.shouldViewTransition = false;
      return this.load({ sync: opts?.sync });
    };
    this.getParsedLocationHref = (location) => {
      return location.publicHref || "/";
    };
    this.resolveRedirect = (redirect2) => {
      const locationHeader = redirect2.headers.get("Location");
      if (!redirect2.options.href || redirect2.options._builtLocation) {
        const location = redirect2.options._builtLocation ?? this.buildLocation(redirect2.options);
        const href = this.getParsedLocationHref(location);
        redirect2.options.href = href;
        redirect2.headers.set("Location", href);
      } else if (locationHeader) try {
        const url = new URL(locationHeader);
        if (this.origin && url.origin === this.origin) {
          const href = url.pathname + url.search + url.hash;
          redirect2.options.href = href;
          redirect2.headers.set("Location", href);
        }
      } catch {
      }
      if (redirect2.options.href && !redirect2.options._builtLocation && isDangerousProtocol(redirect2.options.href, this.protocolAllowlist)) throw new Error("Redirect blocked: unsafe protocol");
      if (!redirect2.headers.get("Location")) redirect2.headers.set("Location", redirect2.options.href);
      return redirect2;
    };
    this.clearCache = (opts) => {
      const filter = opts?.filter;
      if (filter !== void 0) this.stores.setCached(this.stores.cachedMatches.get().filter((m) => !filter(m)));
      else this.stores.setCached([]);
    };
    this.clearExpiredCache = () => {
      const now = Date.now();
      const filter = (d) => {
        const route = this.looseRoutesById[d.routeId];
        if (!route.options.loader) return true;
        const gcTime = (d.preload ? route.options.preloadGcTime ?? this.options.defaultPreloadGcTime : route.options.gcTime ?? this.options.defaultGcTime) ?? 300 * 1e3;
        if (d.status === "error") return true;
        return now - d.updatedAt >= gcTime;
      };
      this.clearCache({ filter });
    };
    this.loadRouteChunk = loadRouteChunk;
    this.preloadRoute = async (opts) => {
      const next = opts._builtLocation ?? this.buildLocation(opts);
      let matches = this.matchRoutes(next, {
        throwOnError: true,
        preload: true,
        dest: opts
      });
      const activeMatchIds = /* @__PURE__ */ new Set([...this.stores.matchesId.get(), ...this.stores.pendingIds.get()]);
      const loadedMatchIds = /* @__PURE__ */ new Set([...activeMatchIds, ...this.stores.cachedIds.get()]);
      const matchesToCache = matches.filter((match) => !loadedMatchIds.has(match.id));
      if (matchesToCache.length) {
        const cachedMatches = this.stores.cachedMatches.get();
        this.stores.setCached([...cachedMatches, ...matchesToCache]);
      }
      try {
        matches = await loadMatches({
          router: this,
          matches,
          location: next,
          preload: true,
          updateMatch: (id, updater) => {
            if (activeMatchIds.has(id)) matches = matches.map((d) => d.id === id ? updater(d) : d);
            else this.updateMatch(id, updater);
          }
        });
        return matches;
      } catch (err) {
        if (isRedirect(err)) {
          if (err.options.reloadDocument) return;
          return await this.preloadRoute({
            ...err.options,
            _fromLocation: next
          });
        }
        if (!isNotFound(err)) console.error(err);
        return;
      }
    };
    this.matchRoute = (location, opts) => {
      const matchLocation = {
        ...location,
        to: location.to ? this.resolvePathWithBase(location.from || "", location.to) : void 0,
        params: location.params || {},
        leaveParams: true
      };
      const next = this.buildLocation(matchLocation);
      if (opts?.pending && this.stores.status.get() !== "pending") return false;
      const baseLocation = (opts?.pending === void 0 ? !this.stores.isLoading.get() : opts.pending) ? this.latestLocation : this.stores.resolvedLocation.get() || this.stores.location.get();
      const match = findSingleMatch(next.pathname, opts?.caseSensitive ?? false, opts?.fuzzy ?? false, baseLocation.pathname, this.processedTree);
      if (!match) return false;
      if (location.params) {
        if (!deepEqual(match.rawParams, location.params, { partial: true })) return false;
      }
      if (opts?.includeSearch ?? true) return deepEqual(baseLocation.search, next.search, { partial: true }) ? match.rawParams : false;
      return match.rawParams;
    };
    this.hasNotFoundMatch = () => {
      return this.stores.matches.get().some((d) => d.status === "notFound" || d.globalNotFound);
    };
    this.getStoreConfig = getStoreConfig;
    this.update({
      defaultPreloadDelay: 50,
      defaultPendingMs: 1e3,
      defaultPendingMinMs: 500,
      context: void 0,
      ...options,
      caseSensitive: options.caseSensitive ?? false,
      notFoundMode: options.notFoundMode ?? "fuzzy",
      stringifySearch: options.stringifySearch ?? defaultStringifySearch,
      parseSearch: options.parseSearch ?? defaultParseSearch,
      protocolAllowlist: options.protocolAllowlist ?? DEFAULT_PROTOCOL_ALLOWLIST
    });
    if (typeof document !== "undefined") self.__TSR_ROUTER__ = this;
  }
  isShell() {
    return !!this.options.isShell;
  }
  isPrerendering() {
    return !!this.options.isPrerendering;
  }
  get state() {
    return this.stores.__store.get();
  }
  setRoutes({ routesById, routesByPath, processedTree }) {
    this.routesById = routesById;
    this.routesByPath = routesByPath;
    this.processedTree = processedTree;
    const notFoundRoute = this.options.notFoundRoute;
    if (notFoundRoute) {
      notFoundRoute.init({ originalIndex: 99999999999 });
      this.routesById[notFoundRoute.id] = notFoundRoute;
    }
  }
  getRouteBranch(route) {
    let branch = this.routeBranchCache.get(route);
    if (!branch) {
      branch = buildRouteBranch(route);
      this.routeBranchCache.set(route, branch);
    }
    return branch;
  }
  get looseRoutesById() {
    return this.routesById;
  }
  getParentContext(parentMatch) {
    return !parentMatch?.id ? this.options.context ?? void 0 : parentMatch.context ?? this.options.context ?? void 0;
  }
  matchRoutesInternal(next, opts) {
    const matchedRoutesResult = this.getMatchedRoutes(next.pathname);
    const { foundRoute, routeParams } = matchedRoutesResult;
    let { matchedRoutes } = matchedRoutesResult;
    let isGlobalNotFound = false;
    if (foundRoute ? foundRoute.path !== "/" && routeParams["**"] : trimPathRight(next.pathname)) if (this.options.notFoundRoute) matchedRoutes = [...matchedRoutes, this.options.notFoundRoute];
    else isGlobalNotFound = true;
    const globalNotFoundRouteId = isGlobalNotFound ? findGlobalNotFoundRouteId(this.options.notFoundMode, matchedRoutes) : void 0;
    const matches = new Array(matchedRoutes.length);
    const previousActiveMatchesByRouteId = /* @__PURE__ */ new Map();
    for (const store of this.stores.matchStores.values()) if (store.routeId) previousActiveMatchesByRouteId.set(store.routeId, store.get());
    for (let index = 0; index < matchedRoutes.length; index++) {
      const route = matchedRoutes[index];
      const parentMatch = matches[index - 1];
      let preMatchSearch;
      let strictMatchSearch;
      let searchError;
      {
        const parentSearch = parentMatch?.search ?? next.search;
        const parentStrictSearch = parentMatch?._strictSearch ?? void 0;
        try {
          const strictSearch = validateSearch(route.options.validateSearch, { ...parentSearch }) ?? void 0;
          preMatchSearch = {
            ...parentSearch,
            ...strictSearch
          };
          strictMatchSearch = {
            ...parentStrictSearch,
            ...strictSearch
          };
          searchError = void 0;
        } catch (err) {
          let searchParamError = err;
          if (!(err instanceof SearchParamError)) searchParamError = new SearchParamError(err.message, { cause: err });
          if (opts?.throwOnError) throw searchParamError;
          preMatchSearch = parentSearch;
          strictMatchSearch = {};
          searchError = searchParamError;
        }
      }
      const loaderDeps = route.options.loaderDeps?.({ search: preMatchSearch }) ?? "";
      const loaderDepsHash = loaderDeps ? JSON.stringify(loaderDeps) : "";
      const { interpolatedPath, usedParams } = interpolatePath({
        path: route.fullPath,
        params: routeParams,
        decoder: this.pathParamsDecoder,
        server: this.isServer
      });
      const matchId = route.id + interpolatedPath + loaderDepsHash;
      const existingMatch = this.getMatch(matchId);
      const previousMatch = previousActiveMatchesByRouteId.get(route.id);
      const strictParams = existingMatch?._strictParams ?? usedParams;
      let paramsError = void 0;
      if (!existingMatch) try {
        extractStrictParams(route, strictParams);
      } catch (err) {
        if (isNotFound(err) || isRedirect(err)) paramsError = err;
        else paramsError = new PathParamError(err.message, { cause: err });
        if (opts?.throwOnError) throw paramsError;
      }
      Object.assign(routeParams, strictParams);
      const cause = previousMatch ? "stay" : "enter";
      let match;
      if (existingMatch) match = {
        ...existingMatch,
        cause,
        params: previousMatch?.params ?? routeParams,
        _strictParams: strictParams,
        search: previousMatch ? nullReplaceEqualDeep(previousMatch.search, preMatchSearch) : nullReplaceEqualDeep(existingMatch.search, preMatchSearch),
        _strictSearch: strictMatchSearch
      };
      else {
        const status = route.options.loader || route.options.beforeLoad || route.lazyFn || routeNeedsPreload(route) ? "pending" : "success";
        match = {
          id: matchId,
          ssr: void 0,
          index,
          routeId: route.id,
          params: previousMatch?.params ?? routeParams,
          _strictParams: strictParams,
          pathname: interpolatedPath,
          updatedAt: Date.now(),
          search: previousMatch ? nullReplaceEqualDeep(previousMatch.search, preMatchSearch) : preMatchSearch,
          _strictSearch: strictMatchSearch,
          searchError: void 0,
          status,
          isFetching: false,
          error: void 0,
          paramsError,
          __routeContext: void 0,
          _nonReactive: { loadPromise: createControlledPromise() },
          __beforeLoadContext: void 0,
          context: {},
          abortController: new AbortController(),
          fetchCount: 0,
          cause,
          loaderDeps: previousMatch ? replaceEqualDeep$1(previousMatch.loaderDeps, loaderDeps) : loaderDeps,
          invalid: false,
          preload: false,
          links: void 0,
          scripts: void 0,
          headScripts: void 0,
          meta: void 0,
          staticData: route.options.staticData || {},
          fullPath: route.fullPath
        };
      }
      if (!opts?.preload) match.globalNotFound = globalNotFoundRouteId === route.id;
      match.searchError = searchError;
      const parentContext = this.getParentContext(parentMatch);
      match.context = {
        ...parentContext,
        ...match.__routeContext,
        ...match.__beforeLoadContext
      };
      matches[index] = match;
    }
    for (let index = 0; index < matches.length; index++) {
      const match = matches[index];
      const route = this.looseRoutesById[match.routeId];
      const existingMatch = this.getMatch(match.id);
      const previousMatch = previousActiveMatchesByRouteId.get(match.routeId);
      match.params = previousMatch ? nullReplaceEqualDeep(previousMatch.params, routeParams) : routeParams;
      if (!existingMatch) {
        const parentMatch = matches[index - 1];
        const parentContext = this.getParentContext(parentMatch);
        if (route.options.context) {
          const contextFnContext = {
            deps: match.loaderDeps,
            params: match.params,
            context: parentContext ?? {},
            location: next,
            navigate: (opts2) => this.navigate({
              ...opts2,
              _fromLocation: next
            }),
            buildLocation: this.buildLocation,
            cause: match.cause,
            abortController: match.abortController,
            preload: !!match.preload,
            matches,
            routeId: route.id
          };
          match.__routeContext = route.options.context(contextFnContext) ?? void 0;
        }
        match.context = {
          ...parentContext,
          ...match.__routeContext,
          ...match.__beforeLoadContext
        };
      }
    }
    return matches;
  }
  /**
  * Lightweight route matching for buildLocation.
  * Only computes fullPath, accumulated search, and params - skipping expensive
  * operations like AbortController, ControlledPromise, loaderDeps, and full match objects.
  */
  matchRoutesLightweight(location) {
    const { matchedRoutes, routeParams } = this.getMatchedRoutes(location.pathname);
    const lastRoute = last(matchedRoutes);
    const accumulatedSearch = { ...location.search };
    for (const route of matchedRoutes) try {
      Object.assign(accumulatedSearch, validateSearch(route.options.validateSearch, accumulatedSearch));
    } catch {
    }
    const lastStateMatchId = last(this.stores.matchesId.get());
    const lastStateMatch = lastStateMatchId && this.stores.matchStores.get(lastStateMatchId)?.get();
    const canReuseParams = lastStateMatch && lastStateMatch.routeId === lastRoute.id && lastStateMatch.pathname === location.pathname;
    let params;
    if (canReuseParams) params = lastStateMatch.params;
    else {
      const strictParams = Object.assign(/* @__PURE__ */ Object.create(null), routeParams);
      for (const route of matchedRoutes) try {
        extractStrictParams(route, strictParams);
      } catch {
      }
      params = strictParams;
    }
    return {
      matchedRoutes,
      fullPath: lastRoute.fullPath,
      search: accumulatedSearch,
      params
    };
  }
};
var SearchParamError = class extends Error {
};
var PathParamError = class extends Error {
};
function getInitialRouterState(location) {
  return {
    loadedAt: 0,
    isLoading: false,
    isTransitioning: false,
    status: "idle",
    resolvedLocation: void 0,
    location,
    matches: [],
    statusCode: 200
  };
}
function validateSearch(validateSearch2, input) {
  if (validateSearch2 == null) return {};
  if ("~standard" in validateSearch2) {
    const result = validateSearch2["~standard"].validate(input);
    if (result instanceof Promise) throw new SearchParamError("Async validation not supported");
    if (result.issues) throw new SearchParamError(JSON.stringify(result.issues, void 0, 2), { cause: result });
    return result.value;
  }
  if ("parse" in validateSearch2) return validateSearch2.parse(input);
  if (typeof validateSearch2 === "function") return validateSearch2(input);
  return {};
}
function getMatchedRoutes({ pathname, routesById, processedTree }) {
  const routeParams = /* @__PURE__ */ Object.create(null);
  const trimmedPath = trimPathRight(pathname);
  let foundRoute = void 0;
  const match = findRouteMatch(trimmedPath, processedTree, true);
  if (match) {
    foundRoute = match.route;
    Object.assign(routeParams, match.rawParams);
  }
  return {
    matchedRoutes: match?.branch || [routesById["__root__"]],
    routeParams,
    foundRoute
  };
}
function applySearchMiddleware({ search, dest, destRoutes, _includeValidateSearch }) {
  return buildMiddlewareChain(destRoutes)(search, dest, _includeValidateSearch ?? false);
}
function buildMiddlewareChain(destRoutes) {
  const context = {
    dest: null,
    _includeValidateSearch: false,
    middlewares: []
  };
  for (const route of destRoutes) {
    if ("search" in route.options) {
      if (route.options.search?.middlewares) context.middlewares.push(...route.options.search.middlewares);
    } else if (route.options.preSearchFilters || route.options.postSearchFilters) {
      const legacyMiddleware = ({ search, next }) => {
        let nextSearch = search;
        if ("preSearchFilters" in route.options && route.options.preSearchFilters) nextSearch = route.options.preSearchFilters.reduce((prev, next2) => next2(prev), search);
        const result = next(nextSearch);
        if ("postSearchFilters" in route.options && route.options.postSearchFilters) return route.options.postSearchFilters.reduce((prev, next2) => next2(prev), result);
        return result;
      };
      context.middlewares.push(legacyMiddleware);
    }
    if (route.options.validateSearch) {
      const validate = ({ search, next }) => {
        const result = next(search);
        if (!context._includeValidateSearch) return result;
        try {
          return {
            ...result,
            ...validateSearch(route.options.validateSearch, result) ?? void 0
          };
        } catch {
          return result;
        }
      };
      context.middlewares.push(validate);
    }
  }
  const final = ({ search }) => {
    const dest = context.dest;
    if (!dest.search) return {};
    if (dest.search === true) return search;
    return functionalUpdate$1(dest.search, search);
  };
  context.middlewares.push(final);
  const applyNext = (index, currentSearch, middlewares) => {
    if (index >= middlewares.length) return currentSearch;
    const middleware = middlewares[index];
    const next = (newSearch) => {
      return applyNext(index + 1, newSearch, middlewares);
    };
    return middleware({
      search: currentSearch,
      next
    });
  };
  return function middleware(search, dest, _includeValidateSearch) {
    context.dest = dest;
    context._includeValidateSearch = _includeValidateSearch;
    return applyNext(0, search, context.middlewares);
  };
}
function findGlobalNotFoundRouteId(notFoundMode, routes) {
  if (notFoundMode !== "root") for (let i = routes.length - 1; i >= 0; i--) {
    const route = routes[i];
    if (route.children) return route.id;
  }
  return rootRouteId;
}
function extractStrictParams(route, accumulatedParams) {
  const parseParams = route.options.params?.parse ?? route.options.parseParams;
  if (parseParams) {
    const result = parseParams(accumulatedParams);
    if (result === false) throw new Error("Route params.parse returned false for a matched route");
    Object.assign(accumulatedParams, result);
  }
}
var BaseRoute = class {
  get to() {
    return this._to;
  }
  get id() {
    return this._id;
  }
  get path() {
    return this._path;
  }
  get fullPath() {
    return this._fullPath;
  }
  constructor(options) {
    this.init = (opts) => {
      this.originalIndex = opts.originalIndex;
      const options2 = this.options;
      const isRoot = !options2?.path && !options2?.id;
      this.parentRoute = this.options.getParentRoute?.();
      if (isRoot) this._path = rootRouteId;
      else if (!this.parentRoute) {
        invariant();
      }
      let path = isRoot ? rootRouteId : options2?.path;
      if (path && path !== "/") path = trimPathLeft(path);
      const customId = options2?.id || path;
      let id = isRoot ? rootRouteId : joinPaths([this.parentRoute.id === "__root__" ? "" : this.parentRoute.id, customId]);
      if (path === "__root__") path = "/";
      if (id !== "__root__") id = joinPaths(["/", id]);
      const fullPath = id === "__root__" ? "/" : joinPaths([this.parentRoute.fullPath, path]);
      this._path = path;
      this._id = id;
      this._fullPath = fullPath;
      this._to = trimPathRight(fullPath);
    };
    this.addChildren = (children) => {
      return this._addFileChildren(children);
    };
    this._addFileChildren = (children) => {
      if (Array.isArray(children)) this.children = children;
      if (typeof children === "object" && children !== null) this.children = Object.values(children);
      return this;
    };
    this._addFileTypes = () => {
      return this;
    };
    this.updateLoader = (options2) => {
      Object.assign(this.options, options2);
      return this;
    };
    this.update = (options2) => {
      Object.assign(this.options, options2);
      return this;
    };
    this.lazy = (lazyFn) => {
      this.lazyFn = lazyFn;
      return this;
    };
    this.redirect = (opts) => redirect({
      from: this.fullPath,
      ...opts
    });
    this.options = options || {};
    this.isRoot = !options?.getParentRoute;
    if (options?.id && options?.path) throw new Error(`Route cannot have both an 'id' and a 'path' option.`);
  }
};
var BaseRootRoute = class extends BaseRoute {
  constructor(options) {
    super(options);
  }
};
function useMatch(opts) {
  const router2 = useRouter();
  const nearestMatchId = reactExports.useContext(opts.from ? dummyMatchContext : matchContext);
  const key = opts.from ?? nearestMatchId;
  const matchStore = key ? opts.from ? router2.stores.getRouteMatchStore(key) : router2.stores.matchStores.get(key) : void 0;
  {
    const match = matchStore?.get();
    if ((opts.shouldThrow ?? true) && !match) {
      invariant();
    }
    if (match === void 0) return;
    return opts.select ? opts.select(match) : match;
  }
}
function useLoaderData(opts) {
  return useMatch({
    from: opts.from,
    strict: opts.strict,
    structuralSharing: opts.structuralSharing,
    select: (s) => {
      return opts.select ? opts.select(s.loaderData) : s.loaderData;
    }
  });
}
function useLoaderDeps(opts) {
  const { select, ...rest } = opts;
  return useMatch({
    ...rest,
    select: (s) => {
      return select ? select(s.loaderDeps) : s.loaderDeps;
    }
  });
}
function useParams(opts) {
  return useMatch({
    from: opts.from,
    shouldThrow: opts.shouldThrow,
    structuralSharing: opts.structuralSharing,
    strict: opts.strict,
    select: (match) => {
      const params = opts.strict === false ? match.params : match._strictParams;
      return opts.select ? opts.select(params) : params;
    }
  });
}
function useSearch(opts) {
  return useMatch({
    from: opts.from,
    strict: opts.strict,
    shouldThrow: opts.shouldThrow,
    structuralSharing: opts.structuralSharing,
    select: (match) => {
      return opts.select ? opts.select(match.search) : match.search;
    }
  });
}
function useNavigate(_defaultOpts) {
  const router2 = useRouter();
  return reactExports.useCallback((options) => {
    return router2.navigate({
      ...options,
      from: options.from ?? _defaultOpts?.from
    });
  }, [_defaultOpts?.from, router2]);
}
function useRouteContext(opts) {
  return useMatch({
    ...opts,
    select: (match) => opts.select ? opts.select(match.context) : match.context
  });
}
requireReactDom();
function useLinkProps(options, forwardedRef) {
  const router2 = useRouter();
  const innerRef = useForwardedRef(forwardedRef);
  const { activeProps, inactiveProps, activeOptions, to, preload: userPreload, preloadDelay: userPreloadDelay, preloadIntentProximity: _preloadIntentProximity, hashScrollIntoView, replace, startTransition, resetScroll, viewTransition, children, target, disabled, style, className, onClick, onBlur, onFocus, onMouseEnter, onMouseLeave, onTouchStart, ignoreBlocker, params: _params, search: _search, hash: _hash, state: _state, mask: _mask, reloadDocument: _reloadDocument, unsafeRelative: _unsafeRelative, from: _from, _fromLocation, ...propsSafeToSpread } = options;
  {
    const safeInternal = isSafeInternal(to);
    if (typeof to === "string" && !safeInternal && to.indexOf(":") > -1) try {
      new URL(to);
      if (isDangerousProtocol(to, router2.protocolAllowlist)) {
        if (false) ;
        return {
          ...propsSafeToSpread,
          ref: innerRef,
          href: void 0,
          ...children && { children },
          ...target && { target },
          ...disabled && { disabled },
          ...style && { style },
          ...className && { className }
        };
      }
      return {
        ...propsSafeToSpread,
        ref: innerRef,
        href: to,
        ...children && { children },
        ...target && { target },
        ...disabled && { disabled },
        ...style && { style },
        ...className && { className }
      };
    } catch {
    }
    const next2 = router2.buildLocation({
      ...options,
      from: options.from
    });
    const hrefOption2 = getHrefOption(next2.maskedLocation ? next2.maskedLocation.publicHref : next2.publicHref, next2.maskedLocation ? next2.maskedLocation.external : next2.external, router2.history, disabled);
    const externalLink2 = (() => {
      if (hrefOption2?.external) {
        if (isDangerousProtocol(hrefOption2.href, router2.protocolAllowlist)) {
          return;
        }
        return hrefOption2.href;
      }
      if (safeInternal) return void 0;
      if (typeof to === "string" && to.indexOf(":") > -1) try {
        new URL(to);
        if (isDangerousProtocol(to, router2.protocolAllowlist)) {
          if (false) ;
          return;
        }
        return to;
      } catch {
      }
    })();
    const isActive2 = (() => {
      if (externalLink2) return false;
      const currentLocation2 = router2.stores.location.get();
      const exact = activeOptions?.exact ?? false;
      if (exact) {
        if (!exactPathTest(currentLocation2.pathname, next2.pathname, router2.basepath)) return false;
      } else {
        const currentPathSplit = removeTrailingSlash(currentLocation2.pathname, router2.basepath);
        const nextPathSplit = removeTrailingSlash(next2.pathname, router2.basepath);
        if (!(currentPathSplit.startsWith(nextPathSplit) && (currentPathSplit.length === nextPathSplit.length || currentPathSplit[nextPathSplit.length] === "/"))) return false;
      }
      if (activeOptions?.includeSearch ?? true) {
        if (currentLocation2.search !== next2.search) {
          const currentSearchEmpty = !currentLocation2.search || typeof currentLocation2.search === "object" && !hasKeys(currentLocation2.search);
          const nextSearchEmpty = !next2.search || typeof next2.search === "object" && !hasKeys(next2.search);
          if (!(currentSearchEmpty && nextSearchEmpty)) {
            if (!deepEqual(currentLocation2.search, next2.search, {
              partial: !exact,
              ignoreUndefined: !activeOptions?.explicitUndefined
            })) return false;
          }
        }
      }
      if (activeOptions?.includeHash) return false;
      return true;
    })();
    if (externalLink2) return {
      ...propsSafeToSpread,
      ref: innerRef,
      href: externalLink2,
      ...children && { children },
      ...target && { target },
      ...disabled && { disabled },
      ...style && { style },
      ...className && { className }
    };
    const resolvedActiveProps2 = isActive2 ? functionalUpdate$1(activeProps, {}) ?? STATIC_ACTIVE_OBJECT : STATIC_EMPTY_OBJECT;
    const resolvedInactiveProps2 = isActive2 ? STATIC_EMPTY_OBJECT : functionalUpdate$1(inactiveProps, {}) ?? STATIC_EMPTY_OBJECT;
    const resolvedStyle2 = (() => {
      const baseStyle = style;
      const activeStyle = resolvedActiveProps2.style;
      const inactiveStyle = resolvedInactiveProps2.style;
      if (!baseStyle && !activeStyle && !inactiveStyle) return;
      if (baseStyle && !activeStyle && !inactiveStyle) return baseStyle;
      if (!baseStyle && activeStyle && !inactiveStyle) return activeStyle;
      if (!baseStyle && !activeStyle && inactiveStyle) return inactiveStyle;
      return {
        ...baseStyle,
        ...activeStyle,
        ...inactiveStyle
      };
    })();
    const resolvedClassName2 = (() => {
      const baseClassName = className;
      const activeClassName = resolvedActiveProps2.className;
      const inactiveClassName = resolvedInactiveProps2.className;
      if (!baseClassName && !activeClassName && !inactiveClassName) return "";
      let out = "";
      if (baseClassName) out = baseClassName;
      if (activeClassName) out = out ? `${out} ${activeClassName}` : activeClassName;
      if (inactiveClassName) out = out ? `${out} ${inactiveClassName}` : inactiveClassName;
      return out;
    })();
    return {
      ...propsSafeToSpread,
      ...resolvedActiveProps2,
      ...resolvedInactiveProps2,
      href: hrefOption2?.href,
      ref: innerRef,
      disabled: !!disabled,
      target,
      ...resolvedStyle2 && { style: resolvedStyle2 },
      ...resolvedClassName2 && { className: resolvedClassName2 },
      ...disabled && STATIC_DISABLED_PROPS,
      ...isActive2 && STATIC_ACTIVE_PROPS
    };
  }
}
var STATIC_EMPTY_OBJECT = {};
var STATIC_ACTIVE_OBJECT = { className: "active" };
var STATIC_DISABLED_PROPS = {
  role: "link",
  "aria-disabled": true
};
var STATIC_ACTIVE_PROPS = {
  "data-status": "active",
  "aria-current": "page"
};
function getHrefOption(publicHref, external, history, disabled) {
  if (disabled) return void 0;
  if (external) return {
    href: publicHref,
    external: true
  };
  return {
    href: history.createHref(publicHref) || "/",
    external: false
  };
}
function isSafeInternal(to) {
  if (typeof to !== "string") return false;
  const zero = to.charCodeAt(0);
  if (zero === 47) return to.charCodeAt(1) !== 47;
  return zero === 46;
}
var Link = reactExports.forwardRef((props, ref) => {
  const { _asChild, ...rest } = props;
  const { type: _type, ...linkProps } = useLinkProps(rest, ref);
  const children = typeof rest.children === "function" ? rest.children({ isActive: linkProps["data-status"] === "active" }) : rest.children;
  if (!_asChild) {
    const { disabled: _, ...rest2 } = linkProps;
    return reactExports.createElement("a", rest2, children);
  }
  return reactExports.createElement(_asChild, linkProps, children);
});
var Route$8 = class Route extends BaseRoute {
  /**
  * @deprecated Use the `createRoute` function instead.
  */
  constructor(options) {
    super(options);
    this.useMatch = (opts) => {
      return useMatch({
        select: opts?.select,
        from: this.id,
        structuralSharing: opts?.structuralSharing
      });
    };
    this.useRouteContext = (opts) => {
      return useRouteContext({
        ...opts,
        from: this.id
      });
    };
    this.useSearch = (opts) => {
      return useSearch({
        select: opts?.select,
        structuralSharing: opts?.structuralSharing,
        from: this.id
      });
    };
    this.useParams = (opts) => {
      return useParams({
        select: opts?.select,
        structuralSharing: opts?.structuralSharing,
        from: this.id
      });
    };
    this.useLoaderDeps = (opts) => {
      return useLoaderDeps({
        ...opts,
        from: this.id
      });
    };
    this.useLoaderData = (opts) => {
      return useLoaderData({
        ...opts,
        from: this.id
      });
    };
    this.useNavigate = () => {
      return useNavigate({ from: this.fullPath });
    };
    this.Link = React.forwardRef((props, ref) => {
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Link, {
        ref,
        from: this.fullPath,
        ...props
      });
    });
  }
};
function createRoute(options) {
  return new Route$8(options);
}
function createRootRouteWithContext() {
  return (options) => {
    return createRootRoute(options);
  };
}
var RootRoute = class extends BaseRootRoute {
  /**
  * @deprecated `RootRoute` is now an internal implementation detail. Use `createRootRoute()` instead.
  */
  constructor(options) {
    super(options);
    this.useMatch = (opts) => {
      return useMatch({
        select: opts?.select,
        from: this.id,
        structuralSharing: opts?.structuralSharing
      });
    };
    this.useRouteContext = (opts) => {
      return useRouteContext({
        ...opts,
        from: this.id
      });
    };
    this.useSearch = (opts) => {
      return useSearch({
        select: opts?.select,
        structuralSharing: opts?.structuralSharing,
        from: this.id
      });
    };
    this.useParams = (opts) => {
      return useParams({
        select: opts?.select,
        structuralSharing: opts?.structuralSharing,
        from: this.id
      });
    };
    this.useLoaderDeps = (opts) => {
      return useLoaderDeps({
        ...opts,
        from: this.id
      });
    };
    this.useLoaderData = (opts) => {
      return useLoaderData({
        ...opts,
        from: this.id
      });
    };
    this.useNavigate = () => {
      return useNavigate({ from: this.fullPath });
    };
    this.Link = React.forwardRef((props, ref) => {
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Link, {
        ref,
        from: this.fullPath,
        ...props
      });
    });
  }
};
function createRootRoute(options) {
  return new RootRoute(options);
}
function createFileRoute(path) {
  return new FileRoute(path, { silent: true }).createRoute;
}
var FileRoute = class {
  constructor(path, _opts) {
    this.path = path;
    this.createRoute = (options) => {
      const route = createRoute(options);
      route.isRoot = false;
      return route;
    };
    this.silent = _opts?.silent;
  }
};
function lazyRouteComponent(importer, exportName) {
  let loadPromise;
  let comp;
  let error;
  let reload;
  const load = () => {
    if (!loadPromise) loadPromise = importer().then((res) => {
      loadPromise = void 0;
      comp = res[exportName ?? "default"];
    }).catch((err) => {
      error = err;
      if (isModuleNotFoundError(error)) {
        if (error instanceof Error && typeof window !== "undefined" && typeof sessionStorage !== "undefined") {
          const storageKey = `tanstack_router_reload:${error.message}`;
          if (!sessionStorage.getItem(storageKey)) {
            sessionStorage.setItem(storageKey, "1");
            reload = true;
          }
        }
      }
    });
    return loadPromise;
  };
  const lazyComp = function Lazy(props) {
    if (reload) {
      window.location.reload();
      throw new Promise(() => {
      });
    }
    if (error) throw error;
    if (!comp) if (reactUse) reactUse(load());
    else throw load();
    return reactExports.createElement(comp, props);
  };
  lazyComp.preload = load;
  return lazyComp;
}
var getStoreFactory = (opts) => {
  return {
    createMutableStore: createNonReactiveMutableStore,
    createReadonlyStore: createNonReactiveReadonlyStore,
    batch: (fn) => fn()
  };
};
var createRouter = (options) => {
  return new Router(options);
};
var Router = class extends RouterCore {
  constructor(options) {
    super(options, getStoreFactory);
  }
};
function Asset(asset) {
  const { attrs, children, nonce } = asset;
  switch (asset.tag) {
    case "title":
      return /* @__PURE__ */ jsxRuntimeExports.jsx("title", {
        ...attrs,
        suppressHydrationWarning: true,
        children
      });
    case "meta":
      return /* @__PURE__ */ jsxRuntimeExports.jsx("meta", {
        ...attrs,
        suppressHydrationWarning: true
      });
    case "link":
      return /* @__PURE__ */ jsxRuntimeExports.jsx("link", {
        ...attrs,
        precedence: attrs?.precedence ?? (attrs?.rel === "stylesheet" ? "default" : void 0),
        nonce,
        suppressHydrationWarning: true
      });
    case "style":
      if (asset.inlineCss && false) ;
      return /* @__PURE__ */ jsxRuntimeExports.jsx("style", {
        ...attrs,
        dangerouslySetInnerHTML: { __html: children },
        nonce
      });
    case "script":
      return /* @__PURE__ */ jsxRuntimeExports.jsx(Script, {
        attrs,
        children
      });
    default:
      return null;
  }
}
function Script({ attrs, children }) {
  useRouter();
  useHydrated();
  const dataScript = typeof attrs?.type === "string" && attrs.type !== "" && attrs.type !== "text/javascript" && attrs.type !== "module";
  reactExports.useEffect(() => {
    if (dataScript) return;
    if (attrs?.src) {
      const normSrc = (() => {
        try {
          const base = document.baseURI || window.location.href;
          return new URL(attrs.src, base).href;
        } catch {
          return attrs.src;
        }
      })();
      if (Array.from(document.querySelectorAll("script[src]")).find((el) => el.src === normSrc)) return;
      const script = document.createElement("script");
      for (const [key, value] of Object.entries(attrs)) if (key !== "suppressHydrationWarning" && value !== void 0 && value !== false) script.setAttribute(key, typeof value === "boolean" ? "" : String(value));
      document.head.appendChild(script);
      return () => {
        if (script.parentNode) script.parentNode.removeChild(script);
      };
    }
    if (typeof children === "string") {
      const typeAttr = typeof attrs?.type === "string" ? attrs.type : "text/javascript";
      const nonceAttr = typeof attrs?.nonce === "string" ? attrs.nonce : void 0;
      if (Array.from(document.querySelectorAll("script:not([src])")).find((el) => {
        if (!(el instanceof HTMLScriptElement)) return false;
        const sType = el.getAttribute("type") ?? "text/javascript";
        const sNonce = el.getAttribute("nonce") ?? void 0;
        return el.textContent === children && sType === typeAttr && sNonce === nonceAttr;
      })) return;
      const script = document.createElement("script");
      script.textContent = children;
      if (attrs) {
        for (const [key, value] of Object.entries(attrs)) if (key !== "suppressHydrationWarning" && value !== void 0 && value !== false) script.setAttribute(key, typeof value === "boolean" ? "" : String(value));
      }
      document.head.appendChild(script);
      return () => {
        if (script.parentNode) script.parentNode.removeChild(script);
      };
    }
  }, [
    attrs,
    children,
    dataScript
  ]);
  {
    if (attrs?.src) return /* @__PURE__ */ jsxRuntimeExports.jsx("script", {
      ...attrs,
      suppressHydrationWarning: true
    });
    if (typeof children === "string") return /* @__PURE__ */ jsxRuntimeExports.jsx("script", {
      ...attrs,
      dangerouslySetInnerHTML: { __html: children },
      suppressHydrationWarning: true
    });
    return null;
  }
}
function buildTagsFromMatches(router2, nonce, matches, assetCrossOrigin) {
  const routeMeta = matches.map((match) => match.meta).filter(Boolean);
  const resultMeta = [];
  const metaByAttribute = {};
  let title;
  for (let i = routeMeta.length - 1; i >= 0; i--) {
    const metas = routeMeta[i];
    for (let j = metas.length - 1; j >= 0; j--) {
      const m = metas[j];
      if (!m) continue;
      if (m.title) {
        if (!title) title = {
          tag: "title",
          children: m.title
        };
      } else if ("script:ld+json" in m) try {
        const json = JSON.stringify(m["script:ld+json"]);
        resultMeta.push({
          tag: "script",
          attrs: { type: "application/ld+json" },
          children: escapeHtml(json)
        });
      } catch {
      }
      else {
        const attribute = m.name ?? m.property;
        if (attribute) if (metaByAttribute[attribute]) continue;
        else metaByAttribute[attribute] = true;
        resultMeta.push({
          tag: "meta",
          attrs: {
            ...m,
            nonce
          }
        });
      }
    }
  }
  if (title) resultMeta.push(title);
  if (nonce) resultMeta.push({
    tag: "meta",
    attrs: {
      property: "csp-nonce",
      content: nonce
    }
  });
  resultMeta.reverse();
  const constructedLinks = matches.map((match) => match.links).filter(Boolean).flat(1).map((link) => ({
    tag: "link",
    attrs: {
      ...link,
      nonce
    }
  }));
  const manifest = router2.ssr?.manifest;
  const assetLinks = matches.map((match) => manifest?.routes[match.routeId]?.assets ?? []).filter(Boolean).flat(1).flatMap((asset) => {
    if (asset.tag === "link") {
      if (isInlinableStylesheet(manifest, asset)) return [];
      return [{
        tag: "link",
        attrs: {
          ...asset.attrs,
          crossOrigin: getAssetCrossOrigin(assetCrossOrigin, "stylesheet") ?? asset.attrs?.crossOrigin,
          suppressHydrationWarning: true,
          nonce
        }
      }];
    }
    if (asset.tag === "style") return [{
      tag: "style",
      attrs: {
        ...asset.attrs,
        nonce
      },
      children: asset.children,
      ...asset.inlineCss ? { inlineCss: true } : {}
    }];
    return [];
  });
  const preloadLinks = [];
  matches.map((match) => router2.looseRoutesById[match.routeId]).forEach((route) => router2.ssr?.manifest?.routes[route.id]?.preloads?.filter(Boolean).forEach((preload) => {
    const preloadLink = resolveManifestAssetLink(preload);
    preloadLinks.push({
      tag: "link",
      attrs: {
        rel: "modulepreload",
        href: preloadLink.href,
        crossOrigin: getAssetCrossOrigin(assetCrossOrigin, "modulepreload") ?? preloadLink.crossOrigin,
        nonce
      }
    });
  }));
  const styles = matches.map((match) => match.styles).flat(1).filter(Boolean).map(({ children, ...attrs }) => ({
    tag: "style",
    attrs: {
      ...attrs,
      nonce
    },
    children
  }));
  const headScripts = matches.map((match) => match.headScripts).flat(1).filter(Boolean).map(({ children, ...script }) => ({
    tag: "script",
    attrs: {
      ...script,
      nonce
    },
    children
  }));
  return uniqBy([
    ...resultMeta,
    ...preloadLinks,
    ...constructedLinks,
    ...assetLinks,
    ...styles,
    ...headScripts
  ], (d) => JSON.stringify(d));
}
var useTags = (assetCrossOrigin) => {
  const router2 = useRouter();
  const nonce = router2.options.ssr?.nonce;
  return buildTagsFromMatches(router2, nonce, router2.stores.matches.get(), assetCrossOrigin);
};
function uniqBy(arr, fn) {
  const seen = /* @__PURE__ */ new Set();
  return arr.filter((item) => {
    const key = fn(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
function HeadContent(props) {
  const tags = useTags(props.assetCrossOrigin);
  const nonce = useRouter().options.ssr?.nonce;
  return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: tags.map((tag) => /* @__PURE__ */ reactExports.createElement(Asset, {
    ...tag,
    key: `tsr-meta-${JSON.stringify(tag)}`,
    nonce
  })) });
}
var Scripts = () => {
  const router2 = useRouter();
  const nonce = router2.options.ssr?.nonce;
  const getAssetScripts = (matches) => {
    const assetScripts = [];
    const manifest = router2.ssr?.manifest;
    if (!manifest) return [];
    matches.map((match) => router2.looseRoutesById[match.routeId]).forEach((route) => manifest.routes[route.id]?.assets?.filter((d) => d.tag === "script").forEach((asset) => {
      assetScripts.push({
        tag: "script",
        attrs: {
          ...asset.attrs,
          nonce
        },
        children: asset.children
      });
    }));
    return assetScripts;
  };
  const getScripts = (matches) => matches.map((match) => match.scripts).flat(1).filter(Boolean).map(({ children, ...script }) => ({
    tag: "script",
    attrs: {
      ...script,
      suppressHydrationWarning: true,
      nonce
    },
    children
  }));
  {
    const activeMatches = router2.stores.matches.get();
    const assetScripts = getAssetScripts(activeMatches);
    return renderScripts(router2, getScripts(activeMatches), assetScripts);
  }
};
function renderScripts(router2, scripts, assetScripts) {
  let serverBufferedScript = void 0;
  if (router2.serverSsr) serverBufferedScript = router2.serverSsr.takeBufferedScripts();
  const allScripts = [...scripts, ...assetScripts];
  if (serverBufferedScript) allScripts.unshift(serverBufferedScript);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(jsxRuntimeExports.Fragment, { children: allScripts.map((asset, i) => /* @__PURE__ */ reactExports.createElement(Asset, {
    ...asset,
    key: `tsr-scripts-${asset.tag}-${i}`
  })) });
}
var Subscribable = class {
  constructor() {
    this.listeners = /* @__PURE__ */ new Set();
    this.subscribe = this.subscribe.bind(this);
  }
  subscribe(listener) {
    this.listeners.add(listener);
    this.onSubscribe();
    return () => {
      this.listeners.delete(listener);
      this.onUnsubscribe();
    };
  }
  hasListeners() {
    return this.listeners.size > 0;
  }
  onSubscribe() {
  }
  onUnsubscribe() {
  }
};
var FocusManager = class extends Subscribable {
  #focused;
  #cleanup;
  #setup;
  constructor() {
    super();
    this.#setup = (onFocus) => {
      if (typeof window !== "undefined" && window.addEventListener) {
        const listener = () => onFocus();
        window.addEventListener("visibilitychange", listener, false);
        return () => {
          window.removeEventListener("visibilitychange", listener);
        };
      }
      return;
    };
  }
  onSubscribe() {
    if (!this.#cleanup) {
      this.setEventListener(this.#setup);
    }
  }
  onUnsubscribe() {
    if (!this.hasListeners()) {
      this.#cleanup?.();
      this.#cleanup = void 0;
    }
  }
  setEventListener(setup) {
    this.#setup = setup;
    this.#cleanup?.();
    this.#cleanup = setup((focused) => {
      if (typeof focused === "boolean") {
        this.setFocused(focused);
      } else {
        this.onFocus();
      }
    });
  }
  setFocused(focused) {
    const changed = this.#focused !== focused;
    if (changed) {
      this.#focused = focused;
      this.onFocus();
    }
  }
  onFocus() {
    const isFocused = this.isFocused();
    this.listeners.forEach((listener) => {
      listener(isFocused);
    });
  }
  isFocused() {
    if (typeof this.#focused === "boolean") {
      return this.#focused;
    }
    return globalThis.document?.visibilityState !== "hidden";
  }
};
var focusManager = new FocusManager();
var defaultTimeoutProvider = {
  // We need the wrapper function syntax below instead of direct references to
  // global setTimeout etc.
  //
  // BAD: `setTimeout: setTimeout`
  // GOOD: `setTimeout: (cb, delay) => setTimeout(cb, delay)`
  //
  // If we use direct references here, then anything that wants to spy on or
  // replace the global setTimeout (like tests) won't work since we'll already
  // have a hard reference to the original implementation at the time when this
  // file was imported.
  setTimeout: (callback, delay) => setTimeout(callback, delay),
  clearTimeout: (timeoutId) => clearTimeout(timeoutId),
  setInterval: (callback, delay) => setInterval(callback, delay),
  clearInterval: (intervalId) => clearInterval(intervalId)
};
var TimeoutManager = class {
  // We cannot have TimeoutManager<T> as we must instantiate it with a concrete
  // type at app boot; and if we leave that type, then any new timer provider
  // would need to support the default provider's concrete timer ID, which is
  // infeasible across environments.
  //
  // We settle for type safety for the TimeoutProvider type, and accept that
  // this class is unsafe internally to allow for extension.
  #provider = defaultTimeoutProvider;
  #providerCalled = false;
  setTimeoutProvider(provider) {
    this.#provider = provider;
  }
  setTimeout(callback, delay) {
    return this.#provider.setTimeout(callback, delay);
  }
  clearTimeout(timeoutId) {
    this.#provider.clearTimeout(timeoutId);
  }
  setInterval(callback, delay) {
    return this.#provider.setInterval(callback, delay);
  }
  clearInterval(intervalId) {
    this.#provider.clearInterval(intervalId);
  }
};
var timeoutManager = new TimeoutManager();
function systemSetTimeoutZero(callback) {
  setTimeout(callback, 0);
}
var isServer = typeof window === "undefined" || "Deno" in globalThis;
function noop() {
}
function functionalUpdate(updater, input) {
  return typeof updater === "function" ? updater(input) : updater;
}
function isValidTimeout(value) {
  return typeof value === "number" && value >= 0 && value !== Infinity;
}
function timeUntilStale(updatedAt, staleTime) {
  return Math.max(updatedAt + (staleTime || 0) - Date.now(), 0);
}
function resolveStaleTime(staleTime, query) {
  return typeof staleTime === "function" ? staleTime(query) : staleTime;
}
function resolveQueryBoolean(option, query) {
  return typeof option === "function" ? option(query) : option;
}
function matchQuery(filters, query) {
  const {
    type = "all",
    exact,
    fetchStatus,
    predicate,
    queryKey,
    stale
  } = filters;
  if (queryKey) {
    if (exact) {
      if (query.queryHash !== hashQueryKeyByOptions(queryKey, query.options)) {
        return false;
      }
    } else if (!partialMatchKey(query.queryKey, queryKey)) {
      return false;
    }
  }
  if (type !== "all") {
    const isActive = query.isActive();
    if (type === "active" && !isActive) {
      return false;
    }
    if (type === "inactive" && isActive) {
      return false;
    }
  }
  if (typeof stale === "boolean" && query.isStale() !== stale) {
    return false;
  }
  if (fetchStatus && fetchStatus !== query.state.fetchStatus) {
    return false;
  }
  if (predicate && !predicate(query)) {
    return false;
  }
  return true;
}
function matchMutation(filters, mutation) {
  const { exact, status, predicate, mutationKey } = filters;
  if (mutationKey) {
    if (!mutation.options.mutationKey) {
      return false;
    }
    if (exact) {
      if (hashKey(mutation.options.mutationKey) !== hashKey(mutationKey)) {
        return false;
      }
    } else if (!partialMatchKey(mutation.options.mutationKey, mutationKey)) {
      return false;
    }
  }
  if (status && mutation.state.status !== status) {
    return false;
  }
  if (predicate && !predicate(mutation)) {
    return false;
  }
  return true;
}
function hashQueryKeyByOptions(queryKey, options) {
  const hashFn = options?.queryKeyHashFn || hashKey;
  return hashFn(queryKey);
}
function hashKey(queryKey) {
  return JSON.stringify(
    queryKey,
    (_, val) => isPlainObject(val) ? Object.keys(val).sort().reduce((result, key) => {
      result[key] = val[key];
      return result;
    }, {}) : val
  );
}
function partialMatchKey(a, b) {
  if (a === b) {
    return true;
  }
  if (typeof a !== typeof b) {
    return false;
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    return Object.keys(b).every((key) => partialMatchKey(a[key], b[key]));
  }
  return false;
}
var hasOwn = Object.prototype.hasOwnProperty;
function replaceEqualDeep(a, b, depth = 0) {
  if (a === b) {
    return a;
  }
  if (depth > 500) return b;
  const array = isPlainArray(a) && isPlainArray(b);
  if (!array && !(isPlainObject(a) && isPlainObject(b))) return b;
  const aItems = array ? a : Object.keys(a);
  const aSize = aItems.length;
  const bItems = array ? b : Object.keys(b);
  const bSize = bItems.length;
  const copy = array ? new Array(bSize) : {};
  let equalItems = 0;
  for (let i = 0; i < bSize; i++) {
    const key = array ? i : bItems[i];
    const aItem = a[key];
    const bItem = b[key];
    if (aItem === bItem) {
      copy[key] = aItem;
      if (array ? i < aSize : hasOwn.call(a, key)) equalItems++;
      continue;
    }
    if (aItem === null || bItem === null || typeof aItem !== "object" || typeof bItem !== "object") {
      copy[key] = bItem;
      continue;
    }
    const v = replaceEqualDeep(aItem, bItem, depth + 1);
    copy[key] = v;
    if (v === aItem) equalItems++;
  }
  return aSize === bSize && equalItems === aSize ? a : copy;
}
function isPlainArray(value) {
  return Array.isArray(value) && value.length === Object.keys(value).length;
}
function isPlainObject(o) {
  if (!hasObjectPrototype(o)) {
    return false;
  }
  const ctor = o.constructor;
  if (ctor === void 0) {
    return true;
  }
  const prot = ctor.prototype;
  if (!hasObjectPrototype(prot)) {
    return false;
  }
  if (!prot.hasOwnProperty("isPrototypeOf")) {
    return false;
  }
  if (Object.getPrototypeOf(o) !== Object.prototype) {
    return false;
  }
  return true;
}
function hasObjectPrototype(o) {
  return Object.prototype.toString.call(o) === "[object Object]";
}
function sleep(timeout) {
  return new Promise((resolve) => {
    timeoutManager.setTimeout(resolve, timeout);
  });
}
function replaceData(prevData, data, options) {
  if (typeof options.structuralSharing === "function") {
    return options.structuralSharing(prevData, data);
  } else if (options.structuralSharing !== false) {
    return replaceEqualDeep(prevData, data);
  }
  return data;
}
function addToEnd(items, item, max = 0) {
  const newItems = [...items, item];
  return max && newItems.length > max ? newItems.slice(1) : newItems;
}
function addToStart(items, item, max = 0) {
  const newItems = [item, ...items];
  return max && newItems.length > max ? newItems.slice(0, -1) : newItems;
}
var skipToken = /* @__PURE__ */ Symbol();
function ensureQueryFn(options, fetchOptions) {
  if (!options.queryFn && fetchOptions?.initialPromise) {
    return () => fetchOptions.initialPromise;
  }
  if (!options.queryFn || options.queryFn === skipToken) {
    return () => Promise.reject(new Error(`Missing queryFn: '${options.queryHash}'`));
  }
  return options.queryFn;
}
function addConsumeAwareSignal(object, getSignal, onCancelled) {
  let consumed = false;
  let signal;
  Object.defineProperty(object, "signal", {
    enumerable: true,
    get: () => {
      signal ??= getSignal();
      if (consumed) {
        return signal;
      }
      consumed = true;
      if (signal.aborted) {
        onCancelled();
      } else {
        signal.addEventListener("abort", onCancelled, { once: true });
      }
      return signal;
    }
  });
  return object;
}
var environmentManager = /* @__PURE__ */ (() => {
  let isServerFn = () => isServer;
  return {
    /**
     * Returns whether the current runtime should be treated as a server environment.
     */
    isServer() {
      return isServerFn();
    },
    /**
     * Overrides the server check globally.
     */
    setIsServer(isServerValue) {
      isServerFn = isServerValue;
    }
  };
})();
function pendingThenable() {
  let resolve;
  let reject;
  const thenable = new Promise((_resolve, _reject) => {
    resolve = _resolve;
    reject = _reject;
  });
  thenable.status = "pending";
  thenable.catch(() => {
  });
  function finalize(data) {
    Object.assign(thenable, data);
    delete thenable.resolve;
    delete thenable.reject;
  }
  thenable.resolve = (value) => {
    finalize({
      status: "fulfilled",
      value
    });
    resolve(value);
  };
  thenable.reject = (reason) => {
    finalize({
      status: "rejected",
      reason
    });
    reject(reason);
  };
  return thenable;
}
var defaultScheduler = systemSetTimeoutZero;
function createNotifyManager() {
  let queue = [];
  let transactions = 0;
  let notifyFn = (callback) => {
    callback();
  };
  let batchNotifyFn = (callback) => {
    callback();
  };
  let scheduleFn = defaultScheduler;
  const schedule = (callback) => {
    if (transactions) {
      queue.push(callback);
    } else {
      scheduleFn(() => {
        notifyFn(callback);
      });
    }
  };
  const flush = () => {
    const originalQueue = queue;
    queue = [];
    if (originalQueue.length) {
      scheduleFn(() => {
        batchNotifyFn(() => {
          originalQueue.forEach((callback) => {
            notifyFn(callback);
          });
        });
      });
    }
  };
  return {
    batch: (callback) => {
      let result;
      transactions++;
      try {
        result = callback();
      } finally {
        transactions--;
        if (!transactions) {
          flush();
        }
      }
      return result;
    },
    /**
     * All calls to the wrapped function will be batched.
     */
    batchCalls: (callback) => {
      return (...args) => {
        schedule(() => {
          callback(...args);
        });
      };
    },
    schedule,
    /**
     * Use this method to set a custom notify function.
     * This can be used to for example wrap notifications with `React.act` while running tests.
     */
    setNotifyFunction: (fn) => {
      notifyFn = fn;
    },
    /**
     * Use this method to set a custom function to batch notifications together into a single tick.
     * By default React Query will use the batch function provided by ReactDOM or React Native.
     */
    setBatchNotifyFunction: (fn) => {
      batchNotifyFn = fn;
    },
    setScheduler: (fn) => {
      scheduleFn = fn;
    }
  };
}
var notifyManager = createNotifyManager();
var OnlineManager = class extends Subscribable {
  #online = true;
  #cleanup;
  #setup;
  constructor() {
    super();
    this.#setup = (onOnline) => {
      if (typeof window !== "undefined" && window.addEventListener) {
        const onlineListener = () => onOnline(true);
        const offlineListener = () => onOnline(false);
        window.addEventListener("online", onlineListener, false);
        window.addEventListener("offline", offlineListener, false);
        return () => {
          window.removeEventListener("online", onlineListener);
          window.removeEventListener("offline", offlineListener);
        };
      }
      return;
    };
  }
  onSubscribe() {
    if (!this.#cleanup) {
      this.setEventListener(this.#setup);
    }
  }
  onUnsubscribe() {
    if (!this.hasListeners()) {
      this.#cleanup?.();
      this.#cleanup = void 0;
    }
  }
  setEventListener(setup) {
    this.#setup = setup;
    this.#cleanup?.();
    this.#cleanup = setup(this.setOnline.bind(this));
  }
  setOnline(online) {
    const changed = this.#online !== online;
    if (changed) {
      this.#online = online;
      this.listeners.forEach((listener) => {
        listener(online);
      });
    }
  }
  isOnline() {
    return this.#online;
  }
};
var onlineManager = new OnlineManager();
function defaultRetryDelay(failureCount) {
  return Math.min(1e3 * 2 ** failureCount, 3e4);
}
function canFetch(networkMode) {
  return (networkMode ?? "online") === "online" ? onlineManager.isOnline() : true;
}
var CancelledError = class extends Error {
  constructor(options) {
    super("CancelledError");
    this.revert = options?.revert;
    this.silent = options?.silent;
  }
};
function createRetryer(config) {
  let isRetryCancelled = false;
  let failureCount = 0;
  let continueFn;
  const thenable = pendingThenable();
  const isResolved = () => thenable.status !== "pending";
  const cancel = (cancelOptions) => {
    if (!isResolved()) {
      const error = new CancelledError(cancelOptions);
      reject(error);
      config.onCancel?.(error);
    }
  };
  const cancelRetry = () => {
    isRetryCancelled = true;
  };
  const continueRetry = () => {
    isRetryCancelled = false;
  };
  const canContinue = () => focusManager.isFocused() && (config.networkMode === "always" || onlineManager.isOnline()) && config.canRun();
  const canStart = () => canFetch(config.networkMode) && config.canRun();
  const resolve = (value) => {
    if (!isResolved()) {
      continueFn?.();
      thenable.resolve(value);
    }
  };
  const reject = (value) => {
    if (!isResolved()) {
      continueFn?.();
      thenable.reject(value);
    }
  };
  const pause = () => {
    return new Promise((continueResolve) => {
      continueFn = (value) => {
        if (isResolved() || canContinue()) {
          continueResolve(value);
        }
      };
      config.onPause?.();
    }).then(() => {
      continueFn = void 0;
      if (!isResolved()) {
        config.onContinue?.();
      }
    });
  };
  const run = () => {
    if (isResolved()) {
      return;
    }
    let promiseOrValue;
    const initialPromise = failureCount === 0 ? config.initialPromise : void 0;
    try {
      promiseOrValue = initialPromise ?? config.fn();
    } catch (error) {
      promiseOrValue = Promise.reject(error);
    }
    Promise.resolve(promiseOrValue).then(resolve).catch((error) => {
      if (isResolved()) {
        return;
      }
      const retry = config.retry ?? (environmentManager.isServer() ? 0 : 3);
      const retryDelay = config.retryDelay ?? defaultRetryDelay;
      const delay = typeof retryDelay === "function" ? retryDelay(failureCount, error) : retryDelay;
      const shouldRetry = retry === true || typeof retry === "number" && failureCount < retry || typeof retry === "function" && retry(failureCount, error);
      if (isRetryCancelled || !shouldRetry) {
        reject(error);
        return;
      }
      failureCount++;
      config.onFail?.(failureCount, error);
      sleep(delay).then(() => {
        return canContinue() ? void 0 : pause();
      }).then(() => {
        if (isRetryCancelled) {
          reject(error);
        } else {
          run();
        }
      });
    });
  };
  return {
    promise: thenable,
    status: () => thenable.status,
    cancel,
    continue: () => {
      continueFn?.();
      return thenable;
    },
    cancelRetry,
    continueRetry,
    canStart,
    start: () => {
      if (canStart()) {
        run();
      } else {
        pause().then(run);
      }
      return thenable;
    }
  };
}
var Removable = class {
  #gcTimeout;
  destroy() {
    this.clearGcTimeout();
  }
  scheduleGc() {
    this.clearGcTimeout();
    if (isValidTimeout(this.gcTime)) {
      this.#gcTimeout = timeoutManager.setTimeout(() => {
        this.optionalRemove();
      }, this.gcTime);
    }
  }
  updateGcTime(newGcTime) {
    this.gcTime = Math.max(
      this.gcTime || 0,
      newGcTime ?? (environmentManager.isServer() ? Infinity : 5 * 60 * 1e3)
    );
  }
  clearGcTimeout() {
    if (this.#gcTimeout !== void 0) {
      timeoutManager.clearTimeout(this.#gcTimeout);
      this.#gcTimeout = void 0;
    }
  }
};
function infiniteQueryBehavior(pages) {
  return {
    onFetch: (context, query) => {
      const options = context.options;
      const direction = context.fetchOptions?.meta?.fetchMore?.direction;
      const oldPages = context.state.data?.pages || [];
      const oldPageParams = context.state.data?.pageParams || [];
      let result = { pages: [], pageParams: [] };
      let currentPage = 0;
      const fetchFn = async () => {
        let cancelled = false;
        const addSignalProperty = (object) => {
          addConsumeAwareSignal(
            object,
            () => context.signal,
            () => cancelled = true
          );
        };
        const queryFn = ensureQueryFn(context.options, context.fetchOptions);
        const fetchPage = async (data, param, previous) => {
          if (cancelled) {
            return Promise.reject(context.signal.reason);
          }
          if (param == null && data.pages.length) {
            return Promise.resolve(data);
          }
          const createQueryFnContext = () => {
            const queryFnContext2 = {
              client: context.client,
              queryKey: context.queryKey,
              pageParam: param,
              direction: previous ? "backward" : "forward",
              meta: context.options.meta
            };
            addSignalProperty(queryFnContext2);
            return queryFnContext2;
          };
          const queryFnContext = createQueryFnContext();
          const page = await queryFn(queryFnContext);
          const { maxPages } = context.options;
          const addTo = previous ? addToStart : addToEnd;
          return {
            pages: addTo(data.pages, page, maxPages),
            pageParams: addTo(data.pageParams, param, maxPages)
          };
        };
        if (direction && oldPages.length) {
          const previous = direction === "backward";
          const pageParamFn = previous ? getPreviousPageParam : getNextPageParam;
          const oldData = {
            pages: oldPages,
            pageParams: oldPageParams
          };
          const param = pageParamFn(options, oldData);
          result = await fetchPage(oldData, param, previous);
        } else {
          const remainingPages = pages ?? oldPages.length;
          do {
            const param = currentPage === 0 ? oldPageParams[0] ?? options.initialPageParam : getNextPageParam(options, result);
            if (currentPage > 0 && param == null) {
              break;
            }
            result = await fetchPage(result, param);
            currentPage++;
          } while (currentPage < remainingPages);
        }
        return result;
      };
      if (context.options.persister) {
        context.fetchFn = () => {
          return context.options.persister?.(
            fetchFn,
            {
              client: context.client,
              queryKey: context.queryKey,
              meta: context.options.meta,
              signal: context.signal
            },
            query
          );
        };
      } else {
        context.fetchFn = fetchFn;
      }
    }
  };
}
function getNextPageParam(options, { pages, pageParams }) {
  const lastIndex = pages.length - 1;
  return pages.length > 0 ? options.getNextPageParam(
    pages[lastIndex],
    pages,
    pageParams[lastIndex],
    pageParams
  ) : void 0;
}
function getPreviousPageParam(options, { pages, pageParams }) {
  return pages.length > 0 ? options.getPreviousPageParam?.(pages[0], pages, pageParams[0], pageParams) : void 0;
}
var Query = class extends Removable {
  #queryType;
  #initialState;
  #revertState;
  #cache;
  #client;
  #retryer;
  #defaultOptions;
  #abortSignalConsumed;
  constructor(config) {
    super();
    this.#abortSignalConsumed = false;
    this.#defaultOptions = config.defaultOptions;
    this.setOptions(config.options);
    this.observers = [];
    this.#client = config.client;
    this.#cache = this.#client.getQueryCache();
    this.queryKey = config.queryKey;
    this.queryHash = config.queryHash;
    this.#initialState = getDefaultState$1(this.options);
    this.state = config.state ?? this.#initialState;
    this.scheduleGc();
  }
  get meta() {
    return this.options.meta;
  }
  get queryType() {
    return this.#queryType;
  }
  get promise() {
    return this.#retryer?.promise;
  }
  setOptions(options) {
    this.options = { ...this.#defaultOptions, ...options };
    if (options?._type) {
      this.#queryType = options._type;
    }
    this.updateGcTime(this.options.gcTime);
    if (this.state && this.state.data === void 0) {
      const defaultState = getDefaultState$1(this.options);
      if (defaultState.data !== void 0) {
        this.setState(
          successState(defaultState.data, defaultState.dataUpdatedAt)
        );
        this.#initialState = defaultState;
      }
    }
  }
  optionalRemove() {
    if (!this.observers.length && this.state.fetchStatus === "idle") {
      this.#cache.remove(this);
    }
  }
  setData(newData, options) {
    const data = replaceData(this.state.data, newData, this.options);
    this.#dispatch({
      data,
      type: "success",
      dataUpdatedAt: options?.updatedAt,
      manual: options?.manual
    });
    return data;
  }
  setState(state) {
    this.#dispatch({ type: "setState", state });
  }
  cancel(options) {
    const promise = this.#retryer?.promise;
    this.#retryer?.cancel(options);
    return promise ? promise.then(noop).catch(noop) : Promise.resolve();
  }
  destroy() {
    super.destroy();
    this.cancel({ silent: true });
  }
  get resetState() {
    return this.#initialState;
  }
  reset() {
    this.destroy();
    this.setState(this.resetState);
  }
  isActive() {
    return this.observers.some(
      (observer) => resolveQueryBoolean(observer.options.enabled, this) !== false
    );
  }
  isDisabled() {
    if (this.getObserversCount() > 0) {
      return !this.isActive();
    }
    return this.options.queryFn === skipToken || !this.isFetched();
  }
  isFetched() {
    return this.state.dataUpdateCount + this.state.errorUpdateCount > 0;
  }
  isStatic() {
    if (this.getObserversCount() > 0) {
      return this.observers.some(
        (observer) => resolveStaleTime(observer.options.staleTime, this) === "static"
      );
    }
    return false;
  }
  isStale() {
    if (this.getObserversCount() > 0) {
      return this.observers.some(
        (observer) => observer.getCurrentResult().isStale
      );
    }
    return this.state.data === void 0 || this.state.isInvalidated;
  }
  isStaleByTime(staleTime = 0) {
    if (this.state.data === void 0) {
      return true;
    }
    if (staleTime === "static") {
      return false;
    }
    if (this.state.isInvalidated) {
      return true;
    }
    return !timeUntilStale(this.state.dataUpdatedAt, staleTime);
  }
  onFocus() {
    const observer = this.observers.find((x) => x.shouldFetchOnWindowFocus());
    observer?.refetch({ cancelRefetch: false });
    this.#retryer?.continue();
  }
  onOnline() {
    const observer = this.observers.find((x) => x.shouldFetchOnReconnect());
    observer?.refetch({ cancelRefetch: false });
    this.#retryer?.continue();
  }
  addObserver(observer) {
    if (!this.observers.includes(observer)) {
      this.observers.push(observer);
      this.clearGcTimeout();
      this.#cache.notify({ type: "observerAdded", query: this, observer });
    }
  }
  removeObserver(observer) {
    if (this.observers.includes(observer)) {
      this.observers = this.observers.filter((x) => x !== observer);
      if (!this.observers.length) {
        if (this.#retryer) {
          if (this.#abortSignalConsumed || this.#isInitialPausedFetch()) {
            this.#retryer.cancel({ revert: true });
          } else {
            this.#retryer.cancelRetry();
          }
        }
        this.scheduleGc();
      }
      this.#cache.notify({ type: "observerRemoved", query: this, observer });
    }
  }
  getObserversCount() {
    return this.observers.length;
  }
  #isInitialPausedFetch() {
    return this.state.fetchStatus === "paused" && this.state.status === "pending";
  }
  invalidate() {
    if (!this.state.isInvalidated) {
      this.#dispatch({ type: "invalidate" });
    }
  }
  async fetch(options, fetchOptions) {
    if (this.state.fetchStatus !== "idle" && // If the promise in the retryer is already rejected, we have to definitely
    // re-start the fetch; there is a chance that the query is still in a
    // pending state when that happens
    this.#retryer?.status() !== "rejected") {
      if (this.state.data !== void 0 && fetchOptions?.cancelRefetch) {
        this.cancel({ silent: true });
      } else if (this.#retryer) {
        this.#retryer.continueRetry();
        return this.#retryer.promise;
      }
    }
    if (options) {
      this.setOptions(options);
    }
    if (!this.options.queryFn) {
      const observer = this.observers.find((x) => x.options.queryFn);
      if (observer) {
        this.setOptions(observer.options);
      }
    }
    const abortController = new AbortController();
    const addSignalProperty = (object) => {
      Object.defineProperty(object, "signal", {
        enumerable: true,
        get: () => {
          this.#abortSignalConsumed = true;
          return abortController.signal;
        }
      });
    };
    const fetchFn = () => {
      const queryFn = ensureQueryFn(this.options, fetchOptions);
      const createQueryFnContext = () => {
        const queryFnContext2 = {
          client: this.#client,
          queryKey: this.queryKey,
          meta: this.meta
        };
        addSignalProperty(queryFnContext2);
        return queryFnContext2;
      };
      const queryFnContext = createQueryFnContext();
      this.#abortSignalConsumed = false;
      if (this.options.persister) {
        return this.options.persister(
          queryFn,
          queryFnContext,
          this
        );
      }
      return queryFn(queryFnContext);
    };
    const createFetchContext = () => {
      const context2 = {
        fetchOptions,
        options: this.options,
        queryKey: this.queryKey,
        client: this.#client,
        state: this.state,
        fetchFn
      };
      addSignalProperty(context2);
      return context2;
    };
    const context = createFetchContext();
    const behavior = this.#queryType === "infinite" ? infiniteQueryBehavior(
      this.options.pages
    ) : this.options.behavior;
    behavior?.onFetch(context, this);
    this.#revertState = this.state;
    if (this.state.fetchStatus === "idle" || this.state.fetchMeta !== context.fetchOptions?.meta) {
      this.#dispatch({ type: "fetch", meta: context.fetchOptions?.meta });
    }
    this.#retryer = createRetryer({
      initialPromise: fetchOptions?.initialPromise,
      fn: context.fetchFn,
      onCancel: (error) => {
        if (error instanceof CancelledError && error.revert) {
          this.setState({
            ...this.#revertState,
            fetchStatus: "idle"
          });
        }
        abortController.abort();
      },
      onFail: (failureCount, error) => {
        this.#dispatch({ type: "failed", failureCount, error });
      },
      onPause: () => {
        this.#dispatch({ type: "pause" });
      },
      onContinue: () => {
        this.#dispatch({ type: "continue" });
      },
      retry: context.options.retry,
      retryDelay: context.options.retryDelay,
      networkMode: context.options.networkMode,
      canRun: () => true
    });
    try {
      const data = await this.#retryer.start();
      if (data === void 0) {
        if (false) ;
        throw new Error(`${this.queryHash} data is undefined`);
      }
      this.setData(data);
      this.#cache.config.onSuccess?.(data, this);
      this.#cache.config.onSettled?.(
        data,
        this.state.error,
        this
      );
      return data;
    } catch (error) {
      if (error instanceof CancelledError) {
        if (error.silent) {
          return this.#retryer.promise;
        } else if (error.revert) {
          if (this.state.data === void 0) {
            throw error;
          }
          return this.state.data;
        }
      }
      this.#dispatch({
        type: "error",
        error
      });
      this.#cache.config.onError?.(
        error,
        this
      );
      this.#cache.config.onSettled?.(
        this.state.data,
        error,
        this
      );
      throw error;
    } finally {
      this.scheduleGc();
    }
  }
  #dispatch(action) {
    const reducer = (state) => {
      switch (action.type) {
        case "failed":
          return {
            ...state,
            fetchFailureCount: action.failureCount,
            fetchFailureReason: action.error
          };
        case "pause":
          return {
            ...state,
            fetchStatus: "paused"
          };
        case "continue":
          return {
            ...state,
            fetchStatus: "fetching"
          };
        case "fetch":
          return {
            ...state,
            ...fetchState(state.data, this.options),
            fetchMeta: action.meta ?? null
          };
        case "success":
          const newState = {
            ...state,
            ...successState(action.data, action.dataUpdatedAt),
            dataUpdateCount: state.dataUpdateCount + 1,
            ...!action.manual && {
              fetchStatus: "idle",
              fetchFailureCount: 0,
              fetchFailureReason: null
            }
          };
          this.#revertState = action.manual ? newState : void 0;
          return newState;
        case "error":
          const error = action.error;
          return {
            ...state,
            error,
            errorUpdateCount: state.errorUpdateCount + 1,
            errorUpdatedAt: Date.now(),
            fetchFailureCount: state.fetchFailureCount + 1,
            fetchFailureReason: error,
            fetchStatus: "idle",
            status: "error",
            // flag existing data as invalidated if we get a background error
            // note that "no data" always means stale so we can set unconditionally here
            isInvalidated: true
          };
        case "invalidate":
          return {
            ...state,
            isInvalidated: true
          };
        case "setState":
          return {
            ...state,
            ...action.state
          };
      }
    };
    this.state = reducer(this.state);
    notifyManager.batch(() => {
      this.observers.forEach((observer) => {
        observer.onQueryUpdate();
      });
      this.#cache.notify({ query: this, type: "updated", action });
    });
  }
};
function fetchState(data, options) {
  return {
    fetchFailureCount: 0,
    fetchFailureReason: null,
    fetchStatus: canFetch(options.networkMode) ? "fetching" : "paused",
    ...data === void 0 && {
      error: null,
      status: "pending"
    }
  };
}
function successState(data, dataUpdatedAt) {
  return {
    data,
    dataUpdatedAt: dataUpdatedAt ?? Date.now(),
    error: null,
    isInvalidated: false,
    status: "success"
  };
}
function getDefaultState$1(options) {
  const data = typeof options.initialData === "function" ? options.initialData() : options.initialData;
  const hasData = data !== void 0;
  const initialDataUpdatedAt = hasData ? typeof options.initialDataUpdatedAt === "function" ? options.initialDataUpdatedAt() : options.initialDataUpdatedAt : 0;
  return {
    data,
    dataUpdateCount: 0,
    dataUpdatedAt: hasData ? initialDataUpdatedAt ?? Date.now() : 0,
    error: null,
    errorUpdateCount: 0,
    errorUpdatedAt: 0,
    fetchFailureCount: 0,
    fetchFailureReason: null,
    fetchMeta: null,
    isInvalidated: false,
    status: hasData ? "success" : "pending",
    fetchStatus: "idle"
  };
}
var Mutation = class extends Removable {
  #client;
  #observers;
  #mutationCache;
  #retryer;
  constructor(config) {
    super();
    this.#client = config.client;
    this.mutationId = config.mutationId;
    this.#mutationCache = config.mutationCache;
    this.#observers = [];
    this.state = config.state || getDefaultState();
    this.setOptions(config.options);
    this.scheduleGc();
  }
  setOptions(options) {
    this.options = options;
    this.updateGcTime(this.options.gcTime);
  }
  get meta() {
    return this.options.meta;
  }
  addObserver(observer) {
    if (!this.#observers.includes(observer)) {
      this.#observers.push(observer);
      this.clearGcTimeout();
      this.#mutationCache.notify({
        type: "observerAdded",
        mutation: this,
        observer
      });
    }
  }
  removeObserver(observer) {
    this.#observers = this.#observers.filter((x) => x !== observer);
    this.scheduleGc();
    this.#mutationCache.notify({
      type: "observerRemoved",
      mutation: this,
      observer
    });
  }
  optionalRemove() {
    if (!this.#observers.length) {
      if (this.state.status === "pending") {
        this.scheduleGc();
      } else {
        this.#mutationCache.remove(this);
      }
    }
  }
  continue() {
    return this.#retryer?.continue() ?? // continuing a mutation assumes that variables are set, mutation must have been dehydrated before
    this.execute(this.state.variables);
  }
  async execute(variables) {
    const onContinue = () => {
      this.#dispatch({ type: "continue" });
    };
    const mutationFnContext = {
      client: this.#client,
      meta: this.options.meta,
      mutationKey: this.options.mutationKey
    };
    this.#retryer = createRetryer({
      fn: () => {
        if (!this.options.mutationFn) {
          return Promise.reject(new Error("No mutationFn found"));
        }
        return this.options.mutationFn(variables, mutationFnContext);
      },
      onFail: (failureCount, error) => {
        this.#dispatch({ type: "failed", failureCount, error });
      },
      onPause: () => {
        this.#dispatch({ type: "pause" });
      },
      onContinue,
      retry: this.options.retry ?? 0,
      retryDelay: this.options.retryDelay,
      networkMode: this.options.networkMode,
      canRun: () => this.#mutationCache.canRun(this)
    });
    const restored = this.state.status === "pending";
    const isPaused = !this.#retryer.canStart();
    try {
      if (restored) {
        onContinue();
      } else {
        this.#dispatch({ type: "pending", variables, isPaused });
        if (this.#mutationCache.config.onMutate) {
          await this.#mutationCache.config.onMutate(
            variables,
            this,
            mutationFnContext
          );
        }
        const context = await this.options.onMutate?.(
          variables,
          mutationFnContext
        );
        if (context !== this.state.context) {
          this.#dispatch({
            type: "pending",
            context,
            variables,
            isPaused
          });
        }
      }
      const data = await this.#retryer.start();
      await this.#mutationCache.config.onSuccess?.(
        data,
        variables,
        this.state.context,
        this,
        mutationFnContext
      );
      await this.options.onSuccess?.(
        data,
        variables,
        this.state.context,
        mutationFnContext
      );
      await this.#mutationCache.config.onSettled?.(
        data,
        null,
        this.state.variables,
        this.state.context,
        this,
        mutationFnContext
      );
      await this.options.onSettled?.(
        data,
        null,
        variables,
        this.state.context,
        mutationFnContext
      );
      this.#dispatch({ type: "success", data });
      return data;
    } catch (error) {
      try {
        await this.#mutationCache.config.onError?.(
          error,
          variables,
          this.state.context,
          this,
          mutationFnContext
        );
      } catch (e) {
        void Promise.reject(e);
      }
      try {
        await this.options.onError?.(
          error,
          variables,
          this.state.context,
          mutationFnContext
        );
      } catch (e) {
        void Promise.reject(e);
      }
      try {
        await this.#mutationCache.config.onSettled?.(
          void 0,
          error,
          this.state.variables,
          this.state.context,
          this,
          mutationFnContext
        );
      } catch (e) {
        void Promise.reject(e);
      }
      try {
        await this.options.onSettled?.(
          void 0,
          error,
          variables,
          this.state.context,
          mutationFnContext
        );
      } catch (e) {
        void Promise.reject(e);
      }
      this.#dispatch({ type: "error", error });
      throw error;
    } finally {
      this.#mutationCache.runNext(this);
    }
  }
  #dispatch(action) {
    const reducer = (state) => {
      switch (action.type) {
        case "failed":
          return {
            ...state,
            failureCount: action.failureCount,
            failureReason: action.error
          };
        case "pause":
          return {
            ...state,
            isPaused: true
          };
        case "continue":
          return {
            ...state,
            isPaused: false
          };
        case "pending":
          return {
            ...state,
            context: action.context,
            data: void 0,
            failureCount: 0,
            failureReason: null,
            error: null,
            isPaused: action.isPaused,
            status: "pending",
            variables: action.variables,
            submittedAt: Date.now()
          };
        case "success":
          return {
            ...state,
            data: action.data,
            failureCount: 0,
            failureReason: null,
            error: null,
            status: "success",
            isPaused: false
          };
        case "error":
          return {
            ...state,
            data: void 0,
            error: action.error,
            failureCount: state.failureCount + 1,
            failureReason: action.error,
            isPaused: false,
            status: "error"
          };
      }
    };
    this.state = reducer(this.state);
    notifyManager.batch(() => {
      this.#observers.forEach((observer) => {
        observer.onMutationUpdate(action);
      });
      this.#mutationCache.notify({
        mutation: this,
        type: "updated",
        action
      });
    });
  }
};
function getDefaultState() {
  return {
    context: void 0,
    data: void 0,
    error: null,
    failureCount: 0,
    failureReason: null,
    isPaused: false,
    status: "idle",
    variables: void 0,
    submittedAt: 0
  };
}
var MutationCache = class extends Subscribable {
  constructor(config = {}) {
    super();
    this.config = config;
    this.#mutations = /* @__PURE__ */ new Set();
    this.#scopes = /* @__PURE__ */ new Map();
    this.#mutationId = 0;
  }
  #mutations;
  #scopes;
  #mutationId;
  build(client, options, state) {
    const mutation = new Mutation({
      client,
      mutationCache: this,
      mutationId: ++this.#mutationId,
      options: client.defaultMutationOptions(options),
      state
    });
    this.add(mutation);
    return mutation;
  }
  add(mutation) {
    this.#mutations.add(mutation);
    const scope = scopeFor(mutation);
    if (typeof scope === "string") {
      const scopedMutations = this.#scopes.get(scope);
      if (scopedMutations) {
        scopedMutations.push(mutation);
      } else {
        this.#scopes.set(scope, [mutation]);
      }
    }
    this.notify({ type: "added", mutation });
  }
  remove(mutation) {
    if (this.#mutations.delete(mutation)) {
      const scope = scopeFor(mutation);
      if (typeof scope === "string") {
        const scopedMutations = this.#scopes.get(scope);
        if (scopedMutations) {
          if (scopedMutations.length > 1) {
            const index = scopedMutations.indexOf(mutation);
            if (index !== -1) {
              scopedMutations.splice(index, 1);
            }
          } else if (scopedMutations[0] === mutation) {
            this.#scopes.delete(scope);
          }
        }
      }
    }
    this.notify({ type: "removed", mutation });
  }
  canRun(mutation) {
    const scope = scopeFor(mutation);
    if (typeof scope === "string") {
      const mutationsWithSameScope = this.#scopes.get(scope);
      const firstPendingMutation = mutationsWithSameScope?.find(
        (m) => m.state.status === "pending"
      );
      return !firstPendingMutation || firstPendingMutation === mutation;
    } else {
      return true;
    }
  }
  runNext(mutation) {
    const scope = scopeFor(mutation);
    if (typeof scope === "string") {
      const foundMutation = this.#scopes.get(scope)?.find((m) => m !== mutation && m.state.isPaused);
      return foundMutation?.continue() ?? Promise.resolve();
    } else {
      return Promise.resolve();
    }
  }
  clear() {
    notifyManager.batch(() => {
      this.#mutations.forEach((mutation) => {
        this.notify({ type: "removed", mutation });
      });
      this.#mutations.clear();
      this.#scopes.clear();
    });
  }
  getAll() {
    return Array.from(this.#mutations);
  }
  find(filters) {
    const defaultedFilters = { exact: true, ...filters };
    return this.getAll().find(
      (mutation) => matchMutation(defaultedFilters, mutation)
    );
  }
  findAll(filters = {}) {
    return this.getAll().filter((mutation) => matchMutation(filters, mutation));
  }
  notify(event) {
    notifyManager.batch(() => {
      this.listeners.forEach((listener) => {
        listener(event);
      });
    });
  }
  resumePausedMutations() {
    const pausedMutations = this.getAll().filter((x) => x.state.isPaused);
    return notifyManager.batch(
      () => Promise.all(
        pausedMutations.map((mutation) => mutation.continue().catch(noop))
      )
    );
  }
};
function scopeFor(mutation) {
  return mutation.options.scope?.id;
}
var QueryCache = class extends Subscribable {
  constructor(config = {}) {
    super();
    this.config = config;
    this.#queries = /* @__PURE__ */ new Map();
  }
  #queries;
  build(client, options, state) {
    const queryKey = options.queryKey;
    const queryHash = options.queryHash ?? hashQueryKeyByOptions(queryKey, options);
    let query = this.get(queryHash);
    if (!query) {
      query = new Query({
        client,
        queryKey,
        queryHash,
        options: client.defaultQueryOptions(options),
        state,
        defaultOptions: client.getQueryDefaults(queryKey)
      });
      this.add(query);
    }
    return query;
  }
  add(query) {
    if (!this.#queries.has(query.queryHash)) {
      this.#queries.set(query.queryHash, query);
      this.notify({
        type: "added",
        query
      });
    }
  }
  remove(query) {
    const queryInMap = this.#queries.get(query.queryHash);
    if (queryInMap) {
      query.destroy();
      if (queryInMap === query) {
        this.#queries.delete(query.queryHash);
      }
      this.notify({ type: "removed", query });
    }
  }
  clear() {
    notifyManager.batch(() => {
      this.getAll().forEach((query) => {
        this.remove(query);
      });
    });
  }
  get(queryHash) {
    return this.#queries.get(queryHash);
  }
  getAll() {
    return [...this.#queries.values()];
  }
  find(filters) {
    const defaultedFilters = { exact: true, ...filters };
    return this.getAll().find(
      (query) => matchQuery(defaultedFilters, query)
    );
  }
  findAll(filters = {}) {
    const queries = this.getAll();
    return Object.keys(filters).length > 0 ? queries.filter((query) => matchQuery(filters, query)) : queries;
  }
  notify(event) {
    notifyManager.batch(() => {
      this.listeners.forEach((listener) => {
        listener(event);
      });
    });
  }
  onFocus() {
    notifyManager.batch(() => {
      this.getAll().forEach((query) => {
        query.onFocus();
      });
    });
  }
  onOnline() {
    notifyManager.batch(() => {
      this.getAll().forEach((query) => {
        query.onOnline();
      });
    });
  }
};
var QueryClient = class {
  #queryCache;
  #mutationCache;
  #defaultOptions;
  #queryDefaults;
  #mutationDefaults;
  #mountCount;
  #unsubscribeFocus;
  #unsubscribeOnline;
  constructor(config = {}) {
    this.#queryCache = config.queryCache || new QueryCache();
    this.#mutationCache = config.mutationCache || new MutationCache();
    this.#defaultOptions = config.defaultOptions || {};
    this.#queryDefaults = /* @__PURE__ */ new Map();
    this.#mutationDefaults = /* @__PURE__ */ new Map();
    this.#mountCount = 0;
  }
  mount() {
    this.#mountCount++;
    if (this.#mountCount !== 1) return;
    this.#unsubscribeFocus = focusManager.subscribe(async (focused) => {
      if (focused) {
        await this.resumePausedMutations();
        this.#queryCache.onFocus();
      }
    });
    this.#unsubscribeOnline = onlineManager.subscribe(async (online) => {
      if (online) {
        await this.resumePausedMutations();
        this.#queryCache.onOnline();
      }
    });
  }
  unmount() {
    this.#mountCount--;
    if (this.#mountCount !== 0) return;
    this.#unsubscribeFocus?.();
    this.#unsubscribeFocus = void 0;
    this.#unsubscribeOnline?.();
    this.#unsubscribeOnline = void 0;
  }
  isFetching(filters) {
    return this.#queryCache.findAll({ ...filters, fetchStatus: "fetching" }).length;
  }
  isMutating(filters) {
    return this.#mutationCache.findAll({ ...filters, status: "pending" }).length;
  }
  /**
   * Imperative (non-reactive) way to retrieve data for a QueryKey.
   * Should only be used in callbacks or functions where reading the latest data is necessary, e.g. for optimistic updates.
   *
   * Hint: Do not use this function inside a component, because it won't receive updates.
   * Use `useQuery` to create a `QueryObserver` that subscribes to changes.
   */
  getQueryData(queryKey) {
    const options = this.defaultQueryOptions({ queryKey });
    return this.#queryCache.get(options.queryHash)?.state.data;
  }
  ensureQueryData(options) {
    const defaultedOptions = this.defaultQueryOptions(options);
    const query = this.#queryCache.build(this, defaultedOptions);
    const cachedData = query.state.data;
    if (cachedData === void 0) {
      return this.fetchQuery(options);
    }
    if (options.revalidateIfStale && query.isStaleByTime(resolveStaleTime(defaultedOptions.staleTime, query))) {
      void this.prefetchQuery(defaultedOptions);
    }
    return Promise.resolve(cachedData);
  }
  getQueriesData(filters) {
    return this.#queryCache.findAll(filters).map(({ queryKey, state }) => {
      const data = state.data;
      return [queryKey, data];
    });
  }
  setQueryData(queryKey, updater, options) {
    const defaultedOptions = this.defaultQueryOptions({ queryKey });
    const query = this.#queryCache.get(
      defaultedOptions.queryHash
    );
    const prevData = query?.state.data;
    const data = functionalUpdate(updater, prevData);
    if (data === void 0) {
      return void 0;
    }
    return this.#queryCache.build(this, defaultedOptions).setData(data, { ...options, manual: true });
  }
  setQueriesData(filters, updater, options) {
    return notifyManager.batch(
      () => this.#queryCache.findAll(filters).map(({ queryKey }) => [
        queryKey,
        this.setQueryData(queryKey, updater, options)
      ])
    );
  }
  getQueryState(queryKey) {
    const options = this.defaultQueryOptions({ queryKey });
    return this.#queryCache.get(
      options.queryHash
    )?.state;
  }
  removeQueries(filters) {
    const queryCache = this.#queryCache;
    notifyManager.batch(() => {
      queryCache.findAll(filters).forEach((query) => {
        queryCache.remove(query);
      });
    });
  }
  resetQueries(filters, options) {
    const queryCache = this.#queryCache;
    return notifyManager.batch(() => {
      queryCache.findAll(filters).forEach((query) => {
        query.reset();
      });
      return this.refetchQueries(
        {
          type: "active",
          ...filters
        },
        options
      );
    });
  }
  cancelQueries(filters, cancelOptions = {}) {
    const defaultedCancelOptions = { revert: true, ...cancelOptions };
    const promises = notifyManager.batch(
      () => this.#queryCache.findAll(filters).map((query) => query.cancel(defaultedCancelOptions))
    );
    return Promise.all(promises).then(noop).catch(noop);
  }
  invalidateQueries(filters, options = {}) {
    return notifyManager.batch(() => {
      this.#queryCache.findAll(filters).forEach((query) => {
        query.invalidate();
      });
      if (filters?.refetchType === "none") {
        return Promise.resolve();
      }
      return this.refetchQueries(
        {
          ...filters,
          type: filters?.refetchType ?? filters?.type ?? "active"
        },
        options
      );
    });
  }
  refetchQueries(filters, options = {}) {
    const fetchOptions = {
      ...options,
      cancelRefetch: options.cancelRefetch ?? true
    };
    const promises = notifyManager.batch(
      () => this.#queryCache.findAll(filters).filter((query) => !query.isDisabled() && !query.isStatic()).map((query) => {
        let promise = query.fetch(void 0, fetchOptions);
        if (!fetchOptions.throwOnError) {
          promise = promise.catch(noop);
        }
        return query.state.fetchStatus === "paused" ? Promise.resolve() : promise;
      })
    );
    return Promise.all(promises).then(noop);
  }
  fetchQuery(options) {
    const defaultedOptions = this.defaultQueryOptions(options);
    if (defaultedOptions.retry === void 0) {
      defaultedOptions.retry = false;
    }
    const query = this.#queryCache.build(this, defaultedOptions);
    return query.isStaleByTime(
      resolveStaleTime(defaultedOptions.staleTime, query)
    ) ? query.fetch(defaultedOptions) : Promise.resolve(query.state.data);
  }
  prefetchQuery(options) {
    return this.fetchQuery(options).then(noop).catch(noop);
  }
  fetchInfiniteQuery(options) {
    options._type = "infinite";
    return this.fetchQuery(options);
  }
  prefetchInfiniteQuery(options) {
    return this.fetchInfiniteQuery(options).then(noop).catch(noop);
  }
  ensureInfiniteQueryData(options) {
    options._type = "infinite";
    return this.ensureQueryData(options);
  }
  resumePausedMutations() {
    if (onlineManager.isOnline()) {
      return this.#mutationCache.resumePausedMutations();
    }
    return Promise.resolve();
  }
  getQueryCache() {
    return this.#queryCache;
  }
  getMutationCache() {
    return this.#mutationCache;
  }
  getDefaultOptions() {
    return this.#defaultOptions;
  }
  setDefaultOptions(options) {
    this.#defaultOptions = options;
  }
  setQueryDefaults(queryKey, options) {
    this.#queryDefaults.set(hashKey(queryKey), {
      queryKey,
      defaultOptions: options
    });
  }
  getQueryDefaults(queryKey) {
    const defaults = [...this.#queryDefaults.values()];
    const result = {};
    defaults.forEach((queryDefault) => {
      if (partialMatchKey(queryKey, queryDefault.queryKey)) {
        Object.assign(result, queryDefault.defaultOptions);
      }
    });
    return result;
  }
  setMutationDefaults(mutationKey, options) {
    this.#mutationDefaults.set(hashKey(mutationKey), {
      mutationKey,
      defaultOptions: options
    });
  }
  getMutationDefaults(mutationKey) {
    const defaults = [...this.#mutationDefaults.values()];
    const result = {};
    defaults.forEach((queryDefault) => {
      if (partialMatchKey(mutationKey, queryDefault.mutationKey)) {
        Object.assign(result, queryDefault.defaultOptions);
      }
    });
    return result;
  }
  defaultQueryOptions(options) {
    if (options._defaulted) {
      return options;
    }
    const defaultedOptions = {
      ...this.#defaultOptions.queries,
      ...this.getQueryDefaults(options.queryKey),
      ...options,
      _defaulted: true
    };
    if (!defaultedOptions.queryHash) {
      defaultedOptions.queryHash = hashQueryKeyByOptions(
        defaultedOptions.queryKey,
        defaultedOptions
      );
    }
    if (defaultedOptions.refetchOnReconnect === void 0) {
      defaultedOptions.refetchOnReconnect = defaultedOptions.networkMode !== "always";
    }
    if (defaultedOptions.throwOnError === void 0) {
      defaultedOptions.throwOnError = !!defaultedOptions.suspense;
    }
    if (!defaultedOptions.networkMode && defaultedOptions.persister) {
      defaultedOptions.networkMode = "offlineFirst";
    }
    if (defaultedOptions.queryFn === skipToken) {
      defaultedOptions.enabled = false;
    }
    return defaultedOptions;
  }
  defaultMutationOptions(options) {
    if (options?._defaulted) {
      return options;
    }
    return {
      ...this.#defaultOptions.mutations,
      ...options?.mutationKey && this.getMutationDefaults(options.mutationKey),
      ...options,
      _defaulted: true
    };
  }
  clear() {
    this.#queryCache.clear();
    this.#mutationCache.clear();
  }
};
var QueryClientContext = reactExports.createContext(
  void 0
);
var QueryClientProvider = ({
  client,
  children
}) => {
  reactExports.useEffect(() => {
    client.mount();
    return () => {
      client.unmount();
    };
  }, [client]);
  return /* @__PURE__ */ jsxRuntimeExports.jsx(QueryClientContext.Provider, { value: client, children });
};
const appCss = "/assets/styles-CYVmYeTD.css";
function NotFoundComponent() {
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex min-h-screen items-center justify-center bg-background px-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-md text-center", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-7xl font-bold text-foreground", children: "404" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { className: "mt-4 text-xl font-semibold text-foreground", children: "Page not found" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: "The page you're looking for doesn't exist or has been moved." }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mt-6", children: /* @__PURE__ */ jsxRuntimeExports.jsx(
      Link,
      {
        to: "/",
        className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
        children: "Go home"
      }
    ) })
  ] }) });
}
function ErrorComponent({ error, reset }) {
  console.error(error);
  const router2 = useRouter();
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "flex min-h-screen items-center justify-center bg-background px-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "max-w-md text-center", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "text-xl font-semibold tracking-tight text-foreground", children: "This page didn't load" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mt-2 text-sm text-muted-foreground", children: "Something went wrong on our end. You can try refreshing or head back home." }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "mt-6 flex flex-wrap justify-center gap-2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "button",
        {
          onClick: () => {
            router2.invalidate();
            reset();
          },
          className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
          children: "Try again"
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        "a",
        {
          href: "/",
          className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
          children: "Go home"
        }
      )
    ] })
  ] }) });
}
const Route$7 = createRootRouteWithContext()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "theme-color", content: "#142922" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" }
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400&display=swap" }
    ]
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent
});
function RootShell({ children }) {
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("html", { lang: "en", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("head", { children: /* @__PURE__ */ jsxRuntimeExports.jsx(HeadContent, {}) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("body", { children: [
      children,
      /* @__PURE__ */ jsxRuntimeExports.jsx(Scripts, {})
    ] })
  ] });
}
function RootComponent() {
  const { queryClient } = Route$7.useRouteContext();
  return /* @__PURE__ */ jsxRuntimeExports.jsx(QueryClientProvider, { client: queryClient, children: /* @__PURE__ */ jsxRuntimeExports.jsx(Outlet, {}) });
}
const BASE_URL = "";
const Route$6 = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries = [
          { path: "/", priority: "1.0" },
          { path: "/listings", priority: "0.9" },
          { path: "/areas", priority: "0.8" },
          { path: "/about", priority: "0.6" },
          { path: "/contact", priority: "0.6" }
        ];
        const urls = entries.map(
          (e) => `  <url>
    <loc>${BASE_URL}${e.path}</loc>
    <priority>${e.priority}</priority>
  </url>`
        );
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;
        return new Response(xml, { headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" } });
      }
    }
  }
});
const $$splitComponentImporter$5 = () => import("./listings-DYW7txgV.js");
const Route$5 = createFileRoute("/listings")({
  validateSearch: (s) => ({
    type: typeof s.type === "string" ? s.type : void 0,
    area: typeof s.area === "string" ? s.area : void 0,
    q: typeof s.q === "string" ? s.q : void 0,
    min: typeof s.min === "number" ? s.min : s.min ? Number(s.min) || void 0 : void 0,
    max: typeof s.max === "number" ? s.max : s.max ? Number(s.max) || void 0 : void 0
  }),
  head: () => ({
    meta: [{
      title: "Listings — Belagavi Estates"
    }, {
      name: "description",
      content: "Browse 1,400+ verified plots, bungalows, flats and commercial properties across Belagavi. Filter by price, type and neighbourhood."
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
const $$splitComponentImporter$4 = () => import("./contact-CCuRkH9l.js");
const Route$4 = createFileRoute("/contact")({
  head: () => ({
    meta: [{
      title: "Contact — Belagavi Estates"
    }, {
      name: "description",
      content: "Tell us what you're looking for. We'll send a private file within 72 hours."
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
const $$splitComponentImporter$3 = () => import("./areas-Bb4JIj8L.js");
const Route$3 = createFileRoute("/areas")({
  head: () => ({
    meta: [{
      title: "Neighbourhoods — Belagavi Estates"
    }, {
      name: "description",
      content: "Explore every neighbourhood we cover in Belagavi, from Tilakwadi to Sahyadri Nagar."
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
const $$splitComponentImporter$2 = () => import("./about-QdrefKBU.js");
const Route$2 = createFileRoute("/about")({
  head: () => ({
    meta: [{
      title: "About — Belagavi Estates"
    }, {
      name: "description",
      content: "How we verify, photograph and curate property in Belagavi."
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
const $$splitComponentImporter$1 = () => import("./index-C5giaP8c.js");
const Route$1 = createFileRoute("/")({
  head: () => ({
    meta: [{
      title: "Belagavi Estates — Land, Homes & Commercial Property in Belagavi"
    }, {
      name: "description",
      content: "A curated registry of 1,400+ verified properties across 300+ neighbourhoods of Belagavi. Plots, bungalows, flats and commercial spaces."
    }, {
      property: "og:title",
      content: "Belagavi Estates"
    }, {
      property: "og:description",
      content: "1,400+ verified properties across Belagavi."
    }]
  }),
  component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
const raw = /* @__PURE__ */ JSON.parse(`[{"sn":"2","type":"Plot","area":"Adarsh nagar","size":"2960 sqft","price":"1.85cr","legal":"Na CTS","direction":"South","additional":null,"landmark":"9th cross Sainath colony","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":18500000,"price_unit":"total","area_norm":"Adarsh Nagar"},{"sn":"3","type":"Flat","area":"Adarsh Nagar","size":"2 bhk","price":"4500 per sqft","legal":null,"direction":null,"additional":"2 flat per floor 2bhk 1165 sqft","landmark":"Niraja swimming pool , Adarsh nagar, 6 th cross","date":"2026-04-29 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Adarsh Nagar"},{"sn":"4","type":"Flat","area":"Adarsh nagar","size":"1165sqft","price":"4500 per sqft","legal":null,"direction":null,"additional":null,"landmark":"near swimming pool","date":"2026-05-04 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Adarsh Nagar"},{"sn":"5","type":"Flat","area":"Adarsh nagar","size":"1,2bhk","price":"4500 per sqft","legal":null,"direction":null,"additional":"2bhk 1000sqft, 1bhk 530sqft","landmark":null,"date":"2026-05-04 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Adarsh Nagar"},{"sn":"6","type":"flat","area":"Adarsh nagar","size":"2,3bhk","price":"4500 per sqft","legal":null,"direction":null,"additional":null,"landmark":"Near by IMER college","date":"2026-05-05 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Adarsh Nagar"},{"sn":"7","type":"Flat","area":"Adarsh Nagar","size":"2,3,4 bhk available","price":"5000₹ per sqft","legal":"east and west","direction":null,"additional":"1150,1250 1587 3bhk 2400 sqft 4bhk","landmark":"Behind imer","date":"2026-05-04 00:00:00","type_norm":"Flat","price_val":5000,"price_unit":"per_sqft","area_norm":"Adarsh Nagar"},{"sn":"8","type":"flat","area":"Adarsh nagar","size":"1600sqft","price":"60L","legal":"na cts","direction":null,"additional":"3bhk first floor and car parking","landmark":null,"date":"2026-05-03 00:00:00","type_norm":"Flat","price_val":6000000,"price_unit":"total","area_norm":"Adarsh Nagar"},{"sn":"9","type":"plot","area":"Adarsh nagar","size":"35*40","price":"85L","legal":"Na cts","direction":"west","additional":null,"landmark":null,"date":"2026-05-04 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Adarsh Nagar"},{"sn":"10","type":"Plot","area":"Adarsh nagar","size":"30*90","price":"90L","legal":"Na e asthi done","direction":"North","additional":null,"landmark":null,"date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":9000000,"price_unit":"total","area_norm":"Adarsh Nagar"},{"sn":"11","type":"Bunglow","area":"Adarsh nagar","size":"26*50","price":"95 lakhs","legal":"NA Layout CTS","direction":"West","additional":"Duplex 1 floor 1 bhk, 2 nd floor 2 bhk","landmark":"Shriram colony","date":"2026-05-04 00:00:00","type_norm":"Bungalow","price_val":9500000,"price_unit":"total","area_norm":"Adarsh Nagar"},{"sn":"12","type":"Bunglow","area":"Adarsh nagar","size":"26*50","price":"95L","legal":"na cts","direction":"north","additional":"single floor 2bhk 10 years old","landmark":"near mahalaxmi layout","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":9500000,"price_unit":"total","area_norm":"Adarsh Nagar"},{"sn":"13","type":"Plot","area":"Adarsh nagar","size":"2000sqft","price":"97L","legal":"na layout cts","direction":"west","additional":null,"landmark":"near DT desai school","date":"2026-05-04 00:00:00","type_norm":"Plot","price_val":9700000,"price_unit":"total","area_norm":"Adarsh Nagar"},{"sn":"14","type":"Bunglow","area":"Adarsh Nagar","size":"30*45","price":"1.10cr","legal":"Na layout cts","direction":"north","additional":"G+1 35 years old building 2bhk+2bhk","landmark":"Near jail school","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Adarsh Nagar"},{"sn":"15","type":"Bunglow","area":"Adarsh Nagar","size":"30*50","price":"1.10cr","legal":"Na layout cts","direction":null,"additional":"15 years old 2bhk+2bhk","landmark":null,"date":"2026-05-04 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Adarsh Nagar"},{"sn":"16","type":"Bunglow","area":"Adarsh Nagar","size":"30*45","price":"1.20cr","legal":"Na layout cts","direction":"North","additional":"Old out","landmark":"Near adarsh school ground","date":"2026-04-23 00:00:00","type_norm":"Bungalow","price_val":12000000,"price_unit":"total","area_norm":"Adarsh Nagar"},{"sn":"17","type":"Plot","area":"Adarsh Nagar","size":"60*40","price":"1.50cr","legal":"na","direction":"west","additional":"side by sidfe 30*40 2 plots","landmark":"200 meteres from vadgaon police station","date":"2026-05-02 00:00:00","type_norm":"Plot","price_val":15000000,"price_unit":"total","area_norm":"Adarsh Nagar"},{"sn":"18","type":"Plot","area":"Adarsh Nagar","size":"30*76","price":"1.5cr","legal":"Na layout cts","direction":"West","additional":null,"landmark":"In Pathavrdhan layout","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":15000000,"price_unit":"total","area_norm":"Adarsh Nagar"},{"sn":"19","type":"Plot","area":"Adarsh Nagar","size":"50*110","price":"60L per gunta","legal":"na cts","direction":"east","additional":null,"landmark":"jail school","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"per_gunta","area_norm":"Adarsh Nagar"},{"sn":"20","type":"Plot","area":"Adarsh Nagar","size":"30*40","price":"75L","legal":"na","direction":"west","additional":null,"landmark":"200 meteres from vadgaon police station","date":"2026-05-02 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Adarsh Nagar"},{"sn":"21","type":"layout","area":"airport road","size":"30*40","price":"3500₹ per sqft","legal":"na cts kjp","direction":"east and north available","additional":null,"landmark":"near potdar school","date":"2026-04-12 00:00:00","type_norm":"Layout","price_val":3500,"price_unit":"per_sqft","area_norm":"Airport Road"},{"sn":"22","type":"layout","area":"airport road","size":"30*40","price":"3500₹ per sqft","legal":"na cts","direction":"all available","additional":null,"landmark":"near potdar school","date":"2026-04-12 00:00:00","type_norm":"Layout","price_val":3500,"price_unit":"per_sqft","area_norm":"Airport Road"},{"sn":"23","type":"Bunglow","area":"Airport road","size":"30*41","price":"60L","legal":"Na layout","direction":"North","additional":null,"landmark":"HONNIHAL VILLAGE NEAR TO SAMBRA AIRPORT BELAGAVI","date":"2026-05-04 00:00:00","type_norm":"Bungalow","price_val":6000000,"price_unit":"total","area_norm":"Airport Road"},{"sn":"24","type":"bunglow","area":"aman nagar","size":"20*40","price":"36L","legal":"bond with pid","direction":null,"additional":"single floor 2bhk","landmark":"adil colony","date":"2026-04-15 00:00:00","type_norm":"Bungalow","price_val":3600000,"price_unit":"total","area_norm":"Aman Nagar"},{"sn":"25","type":"plot","area":"aman nagar","size":"40*110","price":"4100₹ per sqft","legal":null,"direction":"west","additional":"best for tiles business","landmark":"near basiban school","date":"2026-04-10 00:00:00","type_norm":"Plot","price_val":4100,"price_unit":"per_sqft","area_norm":"Aman Nagar"},{"sn":"26","type":"plotable","area":"aman nagar","size":"4.5 acre","price":"8.5L per gunta","legal":null,"direction":null,"additional":null,"landmark":"near potdar school","date":"2026-04-10 00:00:00","type_norm":"Plotable Land","price_val":850000,"price_unit":"per_gunta","area_norm":"Aman Nagar"},{"sn":"27","type":"Plotable","area":"Aman nagar","size":"2 acre 6 gunta","price":"8L per gunta","legal":null,"direction":null,"additional":null,"landmark":"Behind potdar school","date":"pending","type_norm":"Plotable Land","price_val":800000,"price_unit":"per_gunta","area_norm":"Aman Nagar"},{"sn":"28","type":"Commercial","area":"Aman Nagar","size":"6800 (65 width)","price":"19 cr","legal":"Subregister with e khata","direction":"North","additional":null,"landmark":"Near jaibun function hall","date":"2026-04-09 00:00:00","type_norm":"Commercial","price_val":190000000,"price_unit":"total","area_norm":"Aman Nagar"},{"sn":"29","type":"Commercial","area":"angol","size":"30*40","price":"1.10Cr","legal":"na cts","direction":"East","additional":"g+1 total rent of 45k per month","landmark":"near kle engineering college","date":"2026-05-04 00:00:00","type_norm":"Commercial","price_val":11000000,"price_unit":"total","area_norm":"Angol"},{"sn":"30","type":"commercial plot","area":"Angol","size":"60 gunta","price":"12L per gunta","legal":"buda layout","direction":"south","additional":null,"landmark":"near by yellur road","date":"2026-05-15 00:00:00","type_norm":"Plot","price_val":1200000,"price_unit":"per_gunta","area_norm":"Angol"},{"sn":"31","type":"Plot","area":"angol","size":"40*95","price":"24L per gunta","legal":"bond","direction":"North","additional":null,"landmark":"sai colony","date":"2026-04-24 00:00:00","type_norm":"Plot","price_val":2400000,"price_unit":"per_gunta","area_norm":"Angol"},{"sn":"32","type":"Plot","area":"angol","size":"30*95","price":"24L per gunta","legal":"bond","direction":"North","additional":null,"landmark":"sai colony","date":"2026-04-25 00:00:00","type_norm":"Plot","price_val":2400000,"price_unit":"per_gunta","area_norm":"Angol"},{"sn":"33","type":"plot","area":"Angol","size":"30*40","price":"25L","legal":"bond","direction":"south","additional":null,"landmark":"near by mallikarjun school","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":2500000,"price_unit":"total","area_norm":"Angol"},{"sn":"34","type":"Commercial","area":"Angol","size":"10*25 (2 no)","price":"30 lakhs","legal":"Bond","direction":null,"additional":null,"landmark":"Near Harimandir","date":"pending","type_norm":"Commercial","price_val":3000000,"price_unit":"total","area_norm":"Angol"},{"sn":"35","type":"Plot","area":"Angol","size":"25*45","price":"3000₹ per sqft","legal":null,"direction":"South","additional":"3 plots side by side","landmark":"Sai colony","date":"2026-05-04 00:00:00","type_norm":"Plot","price_val":3000,"price_unit":"per_sqft","area_norm":"Angol"},{"sn":"36","type":"Plot","area":"Angol","size":"30*40","price":"30L","legal":"bkhata","direction":"south","additional":"1bhk with patra roof 20 years old","landmark":"in mahaveer nagar near mallikarjun school","date":"2026-05-04 00:00:00","type_norm":"Plot","price_val":3000000,"price_unit":"total","area_norm":"Angol"},{"sn":"37","type":"Bunglow","area":"Angol","size":"14x45sqft","price":"30L Negotiable","legal":"Bond","direction":"south","additional":"1bhk+1bhk","landmark":"opp sant meera","date":"2026-04-15 00:00:00","type_norm":"Bungalow","price_val":3000000,"price_unit":"total","area_norm":"Angol"},{"sn":"38","type":"bunglow","area":"angol","size":"15*45","price":"45L","legal":"bond with pid","direction":null,"additional":"1bhk new building","landmark":"in sai colony","date":"2026-04-10 00:00:00","type_norm":"Bungalow","price_val":4500000,"price_unit":"total","area_norm":"Angol"},{"sn":"39","type":"bunglow","area":"Angol","size":"20*30","price":"58L","legal":"buda layout","direction":"east","additional":"2floor 2bhk+2bhk 10 years old","landmark":"Near by santmira high school","date":"2026-05-06 00:00:00","type_norm":"Bungalow","price_val":5800000,"price_unit":"total","area_norm":"Angol"},{"sn":"40","type":"Bunglow","area":"Angol","size":"20*30","price":"75L","legal":"na layout cts","direction":"East","additional":"20 years old 2bhk","landmark":null,"date":"2026-05-12 00:00:00","type_norm":"Bungalow","price_val":7500000,"price_unit":"total","area_norm":"Angol"},{"sn":"41","type":"plot","area":"angol","size":"1800sqft","price":"80L","legal":"b khata","direction":"east","additional":null,"landmark":"behind virat hotel","date":"3rd april","type_norm":"Plot","price_val":8000000,"price_unit":"total","area_norm":"Angol"},{"sn":"42","type":"Bunglow","area":"Angol","size":"35*72","price":"1.3cr","legal":"b khata subregister","direction":null,"additional":"20 year old","landmark":"bable galli","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":13000000,"price_unit":"total","area_norm":"Angol"},{"sn":"43","type":"Flat","area":"Angol Main Road","size":"2bhk and 3bhk","price":"4500 per","legal":null,"direction":null,"additional":null,"landmark":null,"date":"2026-05-04 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"total","area_norm":"Angol Main Road"},{"sn":"44","type":"Bunglow","area":"Angol Renuka nagar","size":"30*40","price":"85L","legal":"Bond with pid and current connection and 24/7 water supply","direction":"South plot east door","additional":"Furnished 4bhk","landmark":"Near navhind colony","date":"2026-04-06 00:00:00","type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Angol Renuka Nagar"},{"sn":"45","type":"Plot","area":"Angol sai colony","size":"40*55","price":"60L","legal":"B khata subregister","direction":"South","additional":null,"landmark":"Very close to Sai mandir","date":"2026-04-26 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Angol Sai Colony"},{"sn":"46","type":"Plot","area":"Angol sai colony","size":"34*40","price":"38 Lakhs","legal":"Bond","direction":"East","additional":null,"landmark":"https://www.google.com/maps/dir//15.8225665,74.5149957/@15.8227954,74.5154114,142m/data=!3m1!1e3!4m2!4m1!3e3!5m1!1e1?authuser=0&entry=ttu&g_ep=EgoyMDI1MDcxNi4wIKXMDSoASAFQAw%3D%3D","date":"2026-05-04 00:00:00","type_norm":"Plot","price_val":3800000,"price_unit":"total","area_norm":"Angol Sai Colony"},{"sn":"47","type":"Plot","area":"Angol Sai colony","size":"35*70","price":"55L","legal":"Bond","direction":"South East corner","additional":null,"landmark":null,"date":"2026-04-07 00:00:00","type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Angol Sai Colony"},{"sn":"48","type":"Plot","area":"Angol sai colony","size":"60*40","price":"75L","legal":"B khata","direction":"North","additional":null,"landmark":null,"date":"2026-05-09 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Angol Sai Colony"},{"sn":"49","type":"Bunglow","area":"Angol Samruddhi colony","size":"30*50","price":"85L","legal":"b khata","direction":"east","additional":null,"landmark":null,"date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Angol Samruddhi Colony"},{"sn":"50","type":"Bunglow","area":"Angol Samruddhi colony","size":"40*60","price":"1.20cr","legal":null,"direction":"West","additional":"Duplex 4bhk 15 years old","landmark":"Samruddhi colny","date":"2026-04-04 00:00:00","type_norm":"Bungalow","price_val":12000000,"price_unit":"total","area_norm":"Angol Samruddhi Colony"},{"sn":"51","type":"Plot","area":"Angol vadgaon","size":"30*50","price":"1cr","legal":"na cts","direction":"north","additional":null,"landmark":"samruddhi colony","date":"2026-04-29 00:00:00","type_norm":"Plot","price_val":10000000,"price_unit":"total","area_norm":"Angol Vadgaon"},{"sn":"52","type":"commercial","area":"angol vadgaon road","size":"42*75","price":"1.50cr","legal":"na cts","direction":"north","additional":null,"landmark":"near maruti mandir","date":"2026-05-15 00:00:00","type_norm":"Commercial","price_val":15000000,"price_unit":"total","area_norm":"Angol Vadgaon Road"},{"sn":"53","type":"Bunglow","area":"Angol Vadgaon road","size":"30*50","price":"1cr","legal":"Na cts","direction":"North west corner","additional":"2bhk+2bhk 15+ years old","landmark":"On main road","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":10000000,"price_unit":"total","area_norm":"Angol Vadgaon Road"},{"sn":"54","type":"Bunglow","area":"Angol yellur road","size":"45*45","price":"1.05cr","legal":"b khata","direction":"South","additional":"13 years old duplex, 4bhk","landmark":"Near annapurbeshwari temple","date":"pending","type_norm":"Bungalow","price_val":10500000,"price_unit":"total","area_norm":"Angol Yellur Road"},{"sn":"55","type":"plot","area":"anjaneya nagar","size":"40*60","price":"1.58L","legal":"Na layout cts","direction":"west","additional":null,"landmark":"near mahesh pu college","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":158000,"price_unit":"total","area_norm":"Anjaneya Nagar"},{"sn":"56","type":"block Commercial","area":"Anjaneya Nagar","size":"1150 sqft","price":"12000 per sqft","legal":null,"direction":"North","additional":"ground floor","landmark":"Near Reliance Market","date":"2026-04-09 00:00:00","type_norm":"Commercial","price_val":12000,"price_unit":"per_sqft","area_norm":"Anjaneya Nagar"},{"sn":"57","type":"Bunglow","area":"Anjaneya nagar","size":"40*60","price":"3.25cr","legal":"Na cts","direction":"east","additional":"duplex fully furnished 4bhk","landmark":"near nandini dairy","date":"2026-04-11 00:00:00","type_norm":"Bungalow","price_val":32500000,"price_unit":"total","area_norm":"Anjaneya Nagar"},{"sn":"58","type":"Flat","area":"Anjaneya nagar","size":"1726 sqft","price":"5000 per sqft","legal":null,"direction":null,"additional":"One floor one flat, ground floor parking furnished. Possestion in July 2026","landmark":"Near Sai mandir","date":"2026-05-04 00:00:00","type_norm":"Flat","price_val":5000,"price_unit":"per_sqft","area_norm":"Anjaneya Nagar"},{"sn":"59","type":"Bunglow","area":"Anjaneya nagar","size":"30*40","price":"86L","legal":"Na layout kjp buda","direction":"north east","additional":"2bhk, ff 1bhk+1bhk 15k current rent 15 years old","landmark":"near dairy","date":"2026-05-03 00:00:00","type_norm":"Bungalow","price_val":8600000,"price_unit":"total","area_norm":"Anjaneya Nagar"},{"sn":"60","type":"plot","area":"anjaneya nagar","size":"30*45","price":"90L","legal":"na cts","direction":"East","additional":"30 feet road touch","landmark":"near sai mandir","date":"2026-05-16 00:00:00","type_norm":"Plot","price_val":9000000,"price_unit":"total","area_norm":"Anjaneya Nagar"},{"sn":"61","type":"Plot","area":"Anjaneya Nagar","size":"30*50","price":"95 lakhs","legal":null,"direction":"East","additional":"na layout cts","landmark":"Near Mahantesh PU College","date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":9500000,"price_unit":"total","area_norm":"Anjaneya Nagar"},{"sn":"62","type":"Commercial","area":"Anjaneya Nagar","size":"50*86","price":"4.5cr","legal":"Na layout cts","direction":"North","additional":null,"landmark":"Nea Pnt quarters","date":"Have to confirm","type_norm":"Commercial","price_val":45000000,"price_unit":"total","area_norm":"Anjaneya Nagar"},{"sn":"63","type":"Plot","area":"Anjaneya Nagar","size":"30*40","price":"60L","legal":"Na layout cts","direction":"North","additional":null,"landmark":"Near Surabhi hotel","date":"2026-03-01 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Anjaneya Nagar"},{"sn":"64","type":"bunglow","area":"annapuranwadi","size":"40*65","price":"1.35cr","legal":"Na cts layout","direction":null,"additional":"4bhk 15 years old","landmark":"Near by shahu nagar","date":"2026-05-02 00:00:00","type_norm":"Bungalow","price_val":13500000,"price_unit":"total","area_norm":"Annapuranwadi"},{"sn":"65","type":"Plot","area":"Annapurnawadi","size":"10 gunta","price":"5.5cr","legal":"na layout cts","direction":null,"additional":"40 feet road","landmark":"near naumania masjid","date":"2026-05-04 00:00:00","type_norm":"Plot","price_val":55000000,"price_unit":"total","area_norm":"Annapurnawadi"},{"sn":"66","type":"Plot with construction","area":"Annapurnawadi","size":"30*40","price":"1.25cr","legal":"Na layout","direction":"South East corner","additional":"3bhk Duplex Home","landmark":"Near Bauxite road","date":"2026-05-04 00:00:00","type_norm":"Plot","price_val":12500000,"price_unit":"total","area_norm":"Annapurnawadi"},{"sn":"67","type":"Plot","area":"Annapurnwadi","size":"30*40","price":"59L","legal":"Na CTS","direction":"East","additional":null,"landmark":"Near Bauxite road","date":"2026-05-02 00:00:00","type_norm":"Plot","price_val":5900000,"price_unit":"total","area_norm":"Annapurnwadi"},{"sn":"68","type":"Commercial","area":"Apmc market","size":"58 guntas","price":"45cr","legal":null,"direction":null,"additional":"Cold storage","landmark":"20cr loan existing","date":"pending","type_norm":"Commercial","price_val":450000000,"price_unit":"total","area_norm":"Apmc Market"},{"sn":"69","type":"Plot","area":"APMC road","size":"50*80","price":"4.30 cr.","legal":"NA Layout","direction":"North","additional":null,"landmark":"Near Damro Furniture showroom","date":"pending","type_norm":"Plot","price_val":43000000,"price_unit":"total","area_norm":"Apmc Road"},{"sn":"70","type":"bunglow","area":"ashok nagar","size":"11*33","price":"21L","legal":"na cts","direction":null,"additional":"1bhk+1bhk 7k current rent","landmark":"near kannada school","date":"2026-04-30 00:00:00","type_norm":"Bungalow","price_val":2100000,"price_unit":"total","area_norm":"Ashok Nagar"},{"sn":"71","type":"Flat","area":"Ashok Nagar","size":"2bhk","price":"4800 per sqft","legal":null,"direction":null,"additional":"4 flat per floor 1334sqft","landmark":"Sangolirayanna Rayanna school side","date":"2026-04-09 00:00:00","type_norm":"Flat","price_val":4800,"price_unit":"per_sqft","area_norm":"Ashok Nagar"},{"sn":"72","type":"JV","area":"Ashok nagar","size":"40*100","price":null,"legal":null,"direction":null,"additional":"50 L refundable 30L non refundable","landmark":"Near cancer hospital","date":null,"type_norm":"Jv","price_val":null,"price_unit":null,"area_norm":"Ashok Nagar"},{"sn":"73","type":"Bunglow","area":"Ashok Nagar","size":"20*60","price":"1.35Cr","legal":"Na","direction":"North","additional":"Ground floor 2bhk car parking aur 12*15 shop, first floor 2bhk, first floor and second floor Duplex 2bhk. Ground floor fully furnished. First floor unfurnished ground constructed 2017 first floor 2020. 25k current rent.","landmark":"Near yash hospital","date":"pending","type_norm":"Bungalow","price_val":13500000,"price_unit":"total","area_norm":"Ashok Nagar"},{"sn":"74","type":"commercial","area":"Ashok Nagar","size":"20*60","price":"1.50cr","legal":"Commercial 2bhk+3bhk Duplex","direction":"North plot east door","additional":"Na CTS","landmark":"Esi hospital body power gym","date":"pending","type_norm":"Commercial","price_val":15000000,"price_unit":"total","area_norm":"Ashok Nagar"},{"sn":"75","type":"Bunglow","area":"Auto nagar","size":"40*60","price":"1.5 cr.","legal":"NA Layout CTS","direction":null,"additional":"Ground floor ,3 Yr's old","landmark":null,"date":"2026-05-04 00:00:00","type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"Auto Nagar"},{"sn":"76","type":"Bunglow","area":"Auto nagar","size":"20*30","price":"38L","legal":"Bond","direction":null,"additional":"2bhk 14 years","landmark":"Ambedkar colony","date":"pending","type_norm":"Bungalow","price_val":3800000,"price_unit":"total","area_norm":"Auto Nagar"},{"sn":"77","type":"Bunglow","area":"Auto Nagar","size":"40*60","price":"1.5cr","legal":"Na layout","direction":"East","additional":"Semi commercial, 4bhk single floor 3 years old, fully furnished.","landmark":"Laxmipuri layout","date":"pending","type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"Auto Nagar"},{"sn":"78","type":"Plot","area":"Auto Nagar","size":"7 gunta","price":"45L per gunta","legal":"Na CTS land","direction":null,"additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":4500000,"price_unit":"per_gunta","area_norm":"Auto Nagar"},{"sn":"79","type":"Industrial","area":"Autonagar","size":"4500 sqft","price":"1.35cr","legal":"Kiadb","direction":"North east","additional":null,"landmark":"Near harsha hotel","date":"2026-04-23 00:00:00","type_norm":"Industrial","price_val":13500000,"price_unit":"total","area_norm":"Autonagar"},{"sn":"80","type":"Industrial","area":"Autonagar","size":"8 gunta","price":"1.3cr","legal":"Kiadb plot","direction":"East","additional":null,"landmark":null,"date":"pending","type_norm":"Industrial","price_val":13000000,"price_unit":"total","area_norm":"Autonagar"},{"sn":"81","type":"Industrial","area":"Autonagar","size":"45*130","price":"2.2cr","legal":"Kiadb plot","direction":"North west","additional":"Pg+ shop + hall","landmark":"Near uday school","date":"2026-05-04 00:00:00","type_norm":"Industrial","price_val":22000000,"price_unit":"total","area_norm":"Autonagar"},{"sn":"82","type":"Industrial","area":"Autonagar","size":"10 gunta","price":"20L per gunta","legal":"Kiadb plot","direction":"East","additional":null,"landmark":null,"date":"pending","type_norm":"Industrial","price_val":2000000,"price_unit":"per_gunta","area_norm":"Autonagar"},{"sn":"83","type":"Industrial","area":"Autonagar","size":"30*40","price":"52L","legal":"Na layout","direction":"North","additional":"2 shops 2 offices 60 feet road","landmark":null,"date":"2026-05-14 00:00:00","type_norm":"Industrial","price_val":5200000,"price_unit":"total","area_norm":"Autonagar"},{"sn":"84","type":"Industrial","area":"Autonagar","size":"60*100","price":"55 per gunta","legal":"Industrial na","direction":null,"additional":null,"landmark":"Near celebrations hall","date":"pending","type_norm":"Industrial","price_val":55,"price_unit":"per_gunta","area_norm":"Autonagar"},{"sn":"85","type":"Plot","area":"Autonagar","size":"40x60","price":"75L","legal":"na layout kiadb plot","direction":"west","additional":null,"landmark":"near Harsha hotel","date":"pending","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Autonagar"},{"sn":"86","type":"Industrial","area":"Autonagar","size":"40*60","price":"84L","legal":"Kiadb plot","direction":"East","additional":null,"landmark":null,"date":"pending","type_norm":"Industrial","price_val":8400000,"price_unit":"total","area_norm":"Autonagar"},{"sn":"87","type":"Industrial","area":"Autonagar","size":"4500sqft","price":"95L","legal":"Na layout","direction":"South","additional":null,"landmark":null,"date":"-","type_norm":"Industrial","price_val":9500000,"price_unit":"total","area_norm":"Autonagar"},{"sn":"88","type":"Plot","area":"Ayodhya nagar","size":"30*40","price":"35L","legal":"b khata pid e asthi done","direction":"east","additional":"e asthi ready","landmark":"near ayodhya bhavan mandoli road beside lotus county","date":"2026-04-04 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Ayodhya Nagar"},{"sn":"89","type":"plot","area":"Ayodhya Nagar","size":"40*60","price":"4cr","legal":"Na CTS","direction":"North","additional":null,"landmark":"Near pantaloons","date":"2026-05-09 00:00:00","type_norm":"Plot","price_val":40000000,"price_unit":"total","area_norm":"Ayodhya Nagar"},{"sn":"90","type":"Commercial","area":"Ayodhya Nagar","size":"16 gunta","price":"55L per gunta","legal":null,"direction":"North","additional":null,"landmark":"Near patted hospital","date":"pending","type_norm":"Commercial","price_val":5500000,"price_unit":"per_gunta","area_norm":"Ayodhya Nagar"},{"sn":"91","type":"Plot","area":"Ayodhya nagar","size":"60*40","price":"70L","legal":"b khata pid e asthi done","direction":"east","additional":"e asthi ready","landmark":"near ayodhya bhavan mandoli road beside lotus county","date":"2026-04-04 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Ayodhya Nagar"},{"sn":"92","type":"Bunglow","area":"Azad Nagar","size":"29*26","price":"40L","legal":"B khata subregister","direction":null,"additional":"2bhk+2bhk+ terrace hall and kitchen borewell solar","landmark":"Near killa lake","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":4000000,"price_unit":"total","area_norm":"Azad Nagar"},{"sn":"93","type":"plot","area":"azam nagar","size":"30*60","price":"1.15cr","legal":"na cts","direction":null,"additional":null,"landmark":"near petrol pump","date":"2026-05-10 00:00:00","type_norm":"Plot","price_val":11500000,"price_unit":"total","area_norm":"Azam Nagar"},{"sn":"94","type":"Plot","area":"Azam Nagar","size":"40*60","price":"1.50cr","legal":"na layout cts","direction":null,"additional":null,"landmark":"5th cross","date":"pending","type_norm":"Plot","price_val":15000000,"price_unit":"total","area_norm":"Azam Nagar"},{"sn":"95","type":"Plot","area":"Azam Nagar","size":"50*80","price":"2.80cr","legal":"NA Layout CTS","direction":"South","additional":"residential property","landmark":"Near Damro Showroom","date":"2026-05-04 00:00:00","type_norm":"Plot","price_val":28000000,"price_unit":"total","area_norm":"Azam Nagar"},{"sn":"96","type":"Flat","area":"Azam nagar","size":"2bhk","price":"4000 per sqft","legal":null,"direction":null,"additional":"2 flat per floor, 1200 sqft (2 flat available )","landmark":"killedar","date":"2026-04-10 00:00:00","type_norm":"Flat","price_val":4000,"price_unit":"per_sqft","area_norm":"Azam Nagar"},{"sn":"97","type":"flat","area":"azam nagar","size":"1200sqft","price":"40L","legal":null,"direction":null,"additional":"15k current rent 2bhk ground floor 3 years old","landmark":null,"date":"2026-05-16 00:00:00","type_norm":"Flat","price_val":4000000,"price_unit":"total","area_norm":"Azam Nagar"},{"sn":"98","type":"Block Commercial","area":"azam nagar","size":"480sqft","price":"42L","legal":null,"direction":null,"additional":"750sqft 55L, 480sqft 40L, 1140sqft 80L","landmark":"azam nagar circle","date":"2026-05-04 00:00:00","type_norm":"Commercial","price_val":4200000,"price_unit":"total","area_norm":"Azam Nagar"},{"sn":"99","type":"Flat","area":"Azam Nagar","size":null,"price":"45 lakhs","legal":null,"direction":"East","additional":"2 Bhk ( two flat available), 4500 sqft, 2 flat per floor","landmark":"Bus Stop back side","date":"pending","type_norm":"Flat","price_val":4500000,"price_unit":"total","area_norm":"Azam Nagar"},{"sn":"100","type":"Block Commercial","area":"azam nagar","size":"2000 sqft","price":null,"legal":null,"direction":"east","additional":null,"landmark":"near azam nagar circle","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Azam Nagar"},{"sn":"101","type":"Block commercial","area":"Azam nagar","size":"4000sqft","price":"2.70cr","legal":null,"direction":null,"additional":"Located on first floor, front side","landmark":"Near to petrol pump","date":"2026-05-05 00:00:00","type_norm":"Commercial","price_val":27000000,"price_unit":"total","area_norm":"Azam Nagar"},{"sn":"102","type":"Flat","area":"Azam nagar","size":"2,3bhk","price":"3600₹ per sqft","legal":null,"direction":null,"additional":"2bhk 1375sqft, 2bhk 1256sqft, all floors avialable","landmark":"Vidyagiri near azam nagar first cross, backside kle compound","date":null,"type_norm":"Flat","price_val":3600,"price_unit":"per_sqft","area_norm":"Azam Nagar"},{"sn":"103","type":"Plot","area":"Azam nagar","size":"40*40","price":"65L","legal":"Na cts","direction":"North","additional":null,"landmark":"Behind church","date":"2026-05-04 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Azam Nagar"},{"sn":"104","type":"Flat","area":"Azam nagar","size":"1717sqft","price":"68L","legal":null,"direction":null,"additional":"2nd floor 2bhk spacious, main azam nagar road","landmark":null,"date":"pending","type_norm":"Flat","price_val":6800000,"price_unit":"total","area_norm":"Azam Nagar"},{"sn":"105","type":"plot","area":"Azam nagar","size":"28*60","price":"75L","legal":"Na CTS","direction":"South","additional":null,"landmark":"In Vidyageri near Bauxite road","date":"2026-05-02 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Azam Nagar"},{"sn":"106","type":"plot","area":"Azam nagar","size":"40*42","price":"95L","legal":"Na CTS","direction":null,"additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":9500000,"price_unit":"total","area_norm":"Azam Nagar"},{"sn":"107","type":"plot","area":"Bailhongal","size":"4 gunta","price":"1.20cr","legal":null,"direction":"North","additional":null,"landmark":"Bailhongal to dharwad road near HP petrol pump","date":"2026-05-01 00:00:00","type_norm":"Plot","price_val":12000000,"price_unit":"total","area_norm":"Bailhongal"},{"sn":"108","type":"Commercial","area":"Bailur","size":"30 gunta","price":"1.5cr","legal":"Single commercial na","direction":null,"additional":"State highway 56 touch, suitable for petrol pump of Dhaba","landmark":"500meters from bailur bus stand","date":"2026-04-30 00:00:00","type_norm":"Commercial","price_val":15000000,"price_unit":"total","area_norm":"Bailur"},{"sn":"109","type":"plot","area":"Balekundri","size":"1430sqft","price":null,"legal":"Na cts","direction":"east west","additional":null,"landmark":"near by pant nagar","date":"2026-05-08 00:00:00","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Balekundri"},{"sn":"110","type":"plot","area":"Balekundri","size":"1430sqft","price":null,"legal":"Na cts","direction":"east west","additional":null,"landmark":"near by pant nagar","date":"2026-05-08 00:00:00","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Balekundri"},{"sn":"111","type":"plot","area":"Balekundri","size":"1430sqft","price":null,"legal":"Na cts","direction":"east west","additional":null,"landmark":"near by pant nagar","date":"2026-05-08 00:00:00","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Balekundri"},{"sn":"112","type":"plot","area":"balekundri bk","size":"20*100","price":"25L","legal":"na kjp","direction":"north","additional":null,"landmark":"behind wireless groundf","date":"2026-05-05 00:00:00","type_norm":"Plot","price_val":2500000,"price_unit":"total","area_norm":"Balekundri Bk"},{"sn":"113","type":"plot","area":"Balekundri kh","size":"1.5gunta","price":"50L","legal":null,"direction":"East","additional":"2bhk home 38 years old","landmark":"Laxmi galli","date":"pending","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Balekundri Kh"},{"sn":"114","type":"Bunglow","area":"Balekundri kh","size":"30*40","price":"58L","legal":"Na layout","direction":"West plot north door","additional":"4bhk Duplex car parking and borewell","landmark":"Anand Nagar layout sambra road","date":"2026-05-05 00:00:00","type_norm":"Bungalow","price_val":5800000,"price_unit":"total","area_norm":"Balekundri Kh"},{"sn":"115","type":"plot","area":"Balekundri kh","size":"30*38","price":"62L","legal":"Na layout","direction":"North","additional":"2bhk single floor possestion in December","landmark":"Datta mandir","date":"2026-05-05 00:00:00","type_norm":"Plot","price_val":6200000,"price_unit":"total","area_norm":"Balekundri Kh"},{"sn":"116","type":"Indusrties","area":"Bambarga","size":"2 acre","price":"3 lakh per gunta","legal":null,"direction":null,"additional":null,"landmark":null,"date":"pending","type_norm":"Indusrties","price_val":300000,"price_unit":"per_gunta","area_norm":"Bambarga"},{"sn":"117","type":"Plot","area":"Basavan kudachi","size":"30*40","price":"30 lakhs","legal":"NA Layout","direction":"south","additional":null,"landmark":"KHB colony","date":"2026-05-02 00:00:00","type_norm":"Plot","price_val":3000000,"price_unit":"total","area_norm":"Basavan Kudachi"},{"sn":"118","type":"Plot","area":"Basavan kudachi","size":"30*40","price":"30 lakhs","legal":"NA Layout","direction":"north","additional":null,"landmark":"KHB colony","date":"2026-05-02 00:00:00","type_norm":"Plot","price_val":3000000,"price_unit":"total","area_norm":"Basavan Kudachi"},{"sn":"119","type":"Layout","area":"basavan kudachi","size":"30*40 and 30*50 and 40*60","price":"3000₹ per sqft","legal":"Na CTS","direction":"all","additional":null,"landmark":"Near by K H B","date":"2026-04-20 00:00:00","type_norm":"Layout","price_val":3000,"price_unit":"per_sqft","area_norm":"Basavan Kudachi"},{"sn":"120","type":"plot","area":"basavan kudachi","size":"100*100","price":"30L per gunta","legal":null,"direction":"south","additional":null,"landmark":"Highway touch","date":"pending","type_norm":"Plot","price_val":3000000,"price_unit":"per_gunta","area_norm":"Basavan Kudachi"},{"sn":"121","type":"plot","area":"Basavan kudachi","size":"30*40","price":"42L","legal":"Na cts","direction":"North","additional":null,"landmark":"near by KHB colony","date":"2026-04-21 00:00:00","type_norm":"Plot","price_val":4200000,"price_unit":"total","area_norm":"Basavan Kudachi"},{"sn":"122","type":"Plot","area":"Basavan kudachi","size":"40*60","price":"65 lakhs","legal":"NA Layout","direction":"east","additional":null,"landmark":"KHB colony","date":"2026-05-02 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Basavan Kudachi"},{"sn":"123","type":"Plot","area":"basavan kudachi","size":"60*60","price":"70L","legal":"na kjp khb plot","direction":null,"additional":null,"landmark":"in khb layout","date":"pending","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Basavan Kudachi"},{"sn":"124","type":"plot","area":"basavan kudchi","size":"1445sqft","price":"2200₹ persqft","legal":"na kjp buda approved","direction":"east","additional":null,"landmark":"near devraj urs colony","date":"2026-05-15 00:00:00","type_norm":"Plot","price_val":2200,"price_unit":"total","area_norm":"Basavan Kudchi"},{"sn":"125","type":"Plot","area":"Basavan Kudchi","size":"30x40","price":"23 L","legal":"na cts buda approved","direction":"east","additional":"road gutter drainage.","landmark":"near malini city","date":"2026-04-07 00:00:00","type_norm":"Plot","price_val":2300000,"price_unit":"total","area_norm":"Basavan Kudchi"},{"sn":"126","type":"Layout","area":"Basavan kudchi","size":"30*40, 40*60, 30*50","price":"2500₹ per","legal":"Na layout cts buda approved","direction":null,"additional":"Drainage cc road underground drainage,","landmark":"Near khb layout","date":"pending","type_norm":"Layout","price_val":2500,"price_unit":"total","area_norm":"Basavan Kudchi"},{"sn":"127","type":"Layout","area":"Basavan kudchi","size":"30*40 and 40*60","price":"2600 per sqft","legal":null,"direction":"North and West available","additional":null,"landmark":"In Devaraj urs colony","date":"2026-04-10 00:00:00","type_norm":"Layout","price_val":2600,"price_unit":"per_sqft","area_norm":"Basavan Kudchi"},{"sn":"128","type":"plot","area":"basavan kudchi","size":"32*35","price":"2600₹ persqft","legal":"na kjp buda approved","direction":"east","additional":null,"landmark":"near devraj urs colony","date":"2026-05-15 00:00:00","type_norm":"Plot","price_val":2600,"price_unit":"total","area_norm":"Basavan Kudchi"},{"sn":"129","type":"Plot","area":"Basavan kudchi","size":"1120 sqft 30*38","price":"28L","legal":"Na layout","direction":"North","additional":null,"landmark":"In Devaraj urs colony Potdar layout","date":"2026-05-05 00:00:00","type_norm":"Plot","price_val":2800000,"price_unit":"total","area_norm":"Basavan Kudchi"},{"sn":"130","type":"plot","area":"basavan kudchi","size":"30*40","price":"30L","legal":"b khata","direction":"north","additional":null,"landmark":null,"date":"2026-05-10 00:00:00","type_norm":"Plot","price_val":3000000,"price_unit":"total","area_norm":"Basavan Kudchi"},{"sn":"131","type":"Plot","area":"Basavan kudchi","size":"40*60","price":"55 lakhs","legal":"Na layout","direction":"East","additional":null,"landmark":null,"date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Basavan Kudchi"},{"sn":"132","type":"plot","area":"basavan kudchi","size":"35*70","price":"65L","legal":"na kjp buda","direction":"south","additional":null,"landmark":"on rani chennama road","date":"5th april","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Basavan Kudchi"},{"sn":"133","type":"Plot","area":"Basavan kudchi","size":"40*60, 40*60 one after another, east road south 120 and west 40feet","price":"65L per plot","legal":"KHB layout Near water tank","direction":"East and south, west and south","additional":null,"landmark":null,"date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Basavan Kudchi"},{"sn":"134","type":"Plot","area":"Basavan kudchi","size":"29*37","price":"2500 per sqft","legal":"Na CTS","direction":null,"additional":null,"landmark":"near by devaraj URS colony","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":2500,"price_unit":"per_sqft","area_norm":"Basavan Kudchi"},{"sn":"135","type":"Bunglow","area":"Basavan kudchi","size":"1650sqft","price":"72 L","legal":"Na layout","direction":"South plot south door","additional":"Duplex 3bhk 5 years old 15k currently on rent","landmark":"Located in ummed vihar gated society","date":"2026-04-09 00:00:00","type_norm":"Bungalow","price_val":7200000,"price_unit":"total","area_norm":"Basavan Kudchi"},{"sn":"136","type":"Plot","area":"Basavankudchi","size":"40*60","price":"50L","legal":"Na layout","direction":"East","additional":null,"landmark":"In balaji layout","date":"2026-04-29 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Basavankudchi"},{"sn":"137","type":"Plot","area":"Basavann kudachi","size":"9000sqft","price":"2500 per sqft","legal":null,"direction":"North","additional":"Three plots side by side","landmark":null,"date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":2500,"price_unit":"per_sqft","area_norm":"Basavann Kudachi"},{"sn":"138","type":"Plotable","area":"Bastwad","size":"2acre","price":"2.5L per gunta","legal":null,"direction":null,"additional":null,"landmark":"Bastwad to dhamne 2.5km","date":"pending","type_norm":"Plotable Land","price_val":250000,"price_unit":"per_gunta","area_norm":"Bastwad"},{"sn":"139","type":"Bunglow","area":"Bastwad","size":"18*120","price":"37L","legal":"computer utara","direction":"North","additional":"2bhk current on rent for 5.5K","landmark":"500m from suvarna souda","date":"2026-04-06 00:00:00","type_norm":"Bungalow","price_val":3700000,"price_unit":"total","area_norm":"Bastwad"},{"sn":"140","type":"bunglow","area":"bauxite road","size":"40*60","price":"1.25cr","legal":"na cts","direction":"north","additional":"15 years old 3bhk","landmark":"near katti apartment","date":"2026-04-06 00:00:00","type_norm":"Bungalow","price_val":12500000,"price_unit":"total","area_norm":"Bauxite Road"},{"sn":"141","type":"Plot","area":"bauxite road","size":"25*40","price":"2500₹ per sqft","legal":"na","direction":"south","additional":null,"landmark":"behind the mall","date":"pending","type_norm":"Plot","price_val":2500,"price_unit":"per_sqft","area_norm":"Bauxite Road"},{"sn":"142","type":"Plot","area":"bauxite road","size":"25*40","price":"2600₹ per sqft","legal":"na","direction":"north","additional":null,"landmark":"behind the mall","date":"pending","type_norm":"Plot","price_val":2600,"price_unit":"per_sqft","area_norm":"Bauxite Road"},{"sn":"143","type":"commercial","area":"bauxite road","size":"60*80","price":"3.10cr","legal":"na cts","direction":"north east corner","additional":null,"landmark":"near by vaibhav hall","date":"2026-05-11 00:00:00","type_norm":"Commercial","price_val":31000000,"price_unit":"total","area_norm":"Bauxite Road"},{"sn":"144","type":"Flat","area":"bauxite road","size":"2bhk, 3bhk","price":"3400 per sqft","legal":null,"direction":null,"additional":"A wing 4 flat per floor & B wing flat per floor 5 2bhk 1350sqft, 1400sqft & 3bhk 1550sqft, 1800sqft","landmark":"bauxite road, vidya nagar","date":"2026-05-05 00:00:00","type_norm":"Flat","price_val":3400,"price_unit":"per_sqft","area_norm":"Bauxite Road"},{"sn":"145","type":"Bunglow","area":"bauxite road","size":"13*50 (650sqft)","price":"35L","legal":"Computer utara","direction":"east","additional":"GF 1bhk, FF1bhk, external stairs, cc road, water, east facing, ground floor 8 years old, FF 4 years old","landmark":"near betne english school","date":"2026-04-09 00:00:00","type_norm":"Bungalow","price_val":3500000,"price_unit":"total","area_norm":"Bauxite Road"},{"sn":"146","type":"Industrial","area":"bauxite road","size":"10 gunta","price":"35L per gunta","legal":"kiadb plot with commercial permission and subsidy","direction":"east","additional":null,"landmark":"behind oye shawa","date":"2026-05-05 00:00:00","type_norm":"Industrial","price_val":3500000,"price_unit":"per_gunta","area_norm":"Bauxite Road"},{"sn":"147","type":"plot","area":"bauxite road","size":"50*80","price":"4cr","legal":null,"direction":"East","additional":null,"landmark":"near kle school","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":40000000,"price_unit":"total","area_norm":"Bauxite Road"},{"sn":"148","type":"Flat","area":"Bauxite road","size":null,"price":"5500₹ per sqft","legal":null,"direction":null,"additional":"2bhk avialable 1060sqft,1160sqft 3rd and 4th floor available, December possestion 2026","landmark":"Basav colony, on main Bauxite road","date":null,"type_norm":"Flat","price_val":5500,"price_unit":"per_sqft","area_norm":"Bauxite Road"},{"sn":"149","type":"Bunglow","area":"Bauxite road","size":"25*40","price":"60L","legal":"na","direction":null,"additional":"3BHK","landmark":"siddeshwar nagar behind reliance mall","date":"2026-05-05 00:00:00","type_norm":"Bungalow","price_val":6000000,"price_unit":"total","area_norm":"Bauxite Road"},{"sn":"150","type":"Plot","area":"Bauxite road","size":"15 Gunta","price":"65L per gunta","legal":"industrial na","direction":null,"additional":null,"landmark":"Near reliance mall","date":"2026-05-02 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"per_gunta","area_norm":"Bauxite Road"},{"sn":"151","type":"Plot","area":"Bauxite road","size":"40x50","price":"70L","legal":"B khata subregister","direction":"west","additional":null,"landmark":"Behind reliance mall, near Hanuman temple","date":"2026-04-14 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Bauxite Road"},{"sn":"152","type":"Commercial","area":"Bauxite road","size":"40*150","price":"80L per gunta","legal":"na cts","direction":"south","additional":null,"landmark":"Near Vidya nagar bus stop","date":"2026-05-05 00:00:00","type_norm":"Commercial","price_val":8000000,"price_unit":"per_gunta","area_norm":"Bauxite Road"},{"sn":"153","type":"plot","area":"bauxite road","size":"2060sqft","price":"82L","legal":"panchayat na","direction":"south east corner","additional":null,"landmark":"near elite fitness gym near mall","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":8200000,"price_unit":"total","area_norm":"Bauxite Road"},{"sn":"154","type":"Block Commercial","area":"Bauxite road","size":"3200sqft","price":null,"legal":null,"direction":"north east corner","additional":null,"landmark":"baxuite road","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Bauxite Road"},{"sn":"155","type":"Industrial","area":"Bauxite road","size":"10 gunta","price":null,"legal":"indsutrial; plot","direction":null,"additional":null,"landmark":"near marui suzuki service centre","date":null,"type_norm":"Industrial","price_val":null,"price_unit":null,"area_norm":"Bauxite Road"},{"sn":"156","type":"Plot","area":"Bauxite road","size":"8 gunta","price":null,"legal":null,"direction":null,"additional":"idealfor apartments","landmark":"near sai mandir","date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Bauxite Road"},{"sn":"157","type":"plot","area":"Bauxite road","size":"1100sqft","price":"₹4500 per sqft","legal":null,"direction":null,"additional":"2bhk possestion in December","landmark":"Behind UK mall","date":null,"type_norm":"Plot","price_val":4500,"price_unit":"per_sqft","area_norm":"Bauxite Road"},{"sn":"158","type":"Bunglow","area":"Bauxite road","size":"30*45","price":"1.15cr","legal":"Subregister","direction":"South East corner","additional":"2700 sqft 4bhk","landmark":"Near Somnath lawns","date":"2026-04-14 00:00:00","type_norm":"Bungalow","price_val":11500000,"price_unit":"total","area_norm":"Bauxite Road"},{"sn":"159","type":"Commercial","area":"Bauxite road","size":"40*60","price":"1.7cr","legal":"Na CTS","direction":"North","additional":null,"landmark":"Near Vidya nagar bus stop","date":null,"type_norm":"Commercial","price_val":17000000,"price_unit":"total","area_norm":"Bauxite Road"},{"sn":"160","type":"Plot","area":"Bauxite road","size":"20*40","price":"22L","legal":"Panchyat na","direction":"East","additional":null,"landmark":"Kalmeshwar Nagar","date":"pending","type_norm":"Plot","price_val":2200000,"price_unit":"total","area_norm":"Bauxite Road"},{"sn":"161","type":"Plot","area":"Bauxite road","size":"60*80","price":"3.6cr","legal":"Na cts","direction":"North","additional":null,"landmark":"Near old church","date":"2026-05-05 00:00:00","type_norm":"Plot","price_val":36000000,"price_unit":"total","area_norm":"Bauxite Road"},{"sn":"162","type":"Commercial","area":"Bauxite road","size":"3650sqft","price":"4.25cr","legal":"Na layout","direction":"North","additional":null,"landmark":"Near damro","date":null,"type_norm":"Commercial","price_val":42500000,"price_unit":"total","area_norm":"Bauxite Road"},{"sn":"163","type":"Commercial","area":"Bauxite road","size":"5.5gunta","price":"5.5cr","legal":"Na layout","direction":"North","additional":null,"landmark":"Near maratha mandal dental College","date":"2026-05-14 00:00:00","type_norm":"Commercial","price_val":55000000,"price_unit":"total","area_norm":"Bauxite Road"},{"sn":"164","type":"Jv","area":"Bauxite road","size":"72 gunta","price":"73 gunta","legal":null,"direction":null,"additional":"Jv for apartment only","landmark":"Near Sai mandir","date":"pending","type_norm":"Jv","price_val":73,"price_unit":"total","area_norm":"Bauxite Road"},{"sn":"165","type":"Block Commercial","area":"Bauxite road","size":null,"price":null,"legal":null,"direction":null,"additional":"1900 sqft ground floor 15k, first floor 12k and second floor 7k per sqft","landmark":"Basav colony, on main Bauxite road","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Bauxite Road"},{"sn":"166","type":"Bunglow","area":"Bauxite road basav colony","size":"30*40","price":"90 Lakhs","legal":"na panchyat","direction":"North west corner","additional":"2bhk","landmark":"Near Mezban hall","date":"2026-05-05 00:00:00","type_norm":"Bungalow","price_val":9000000,"price_unit":"total","area_norm":"Bauxite Road Basav Colony"},{"sn":"167","type":"Commercial","area":"Belgunda","size":"15 gunta","price":"16L per gunta","legal":"Single na","direction":null,"additional":null,"landmark":"Near shangrila hotel","date":"2026-05-05 00:00:00","type_norm":"Commercial","price_val":1600000,"price_unit":"per_gunta","area_norm":"Belgunda"},{"sn":"168","type":"Bunglow","area":"Benkanhalli","size":"5 Gunta","price":"90L","legal":"Na layout","direction":"East","additional":"2bhk built in jamburi bricks,","landmark":"Near Sagar godown","date":"pending","type_norm":"Bungalow","price_val":9000000,"price_unit":"total","area_norm":"Benkanhalli"},{"sn":"169","type":"Plot","area":"Bhagaynagr","size":"60*90","price":"50L per","legal":"Na cts","direction":"West","additional":null,"landmark":"Near 10th cross","date":"2026-05-01 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Bhagaynagr"},{"sn":"170","type":"Plot","area":"Bhagya nagar","size":"26*83","price":"62 lakhs per gunta","legal":"NA CTS","direction":"West","additional":null,"landmark":"7th cross","date":"2026-05-09 00:00:00","type_norm":"Plot","price_val":6200000,"price_unit":"per_gunta","area_norm":"Bhagya Nagar"},{"sn":"171","type":"Flat","area":"bhagya nagar","size":"1875sqft","price":"75L","legal":null,"direction":"east","additional":"3bhk fully furnished","landmark":"9th cross","date":"pending","type_norm":"Flat","price_val":7500000,"price_unit":"total","area_norm":"Bhagya Nagar"},{"sn":"172","type":"Plot","area":"bhagyanagar","size":"26*80","price":"1.15cr","legal":"na layout cts","direction":"west","additional":null,"landmark":"7th cross","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":11500000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"173","type":"Flat","area":"Bhagyanagar","size":"1700 sqft","price":"1.25cr","legal":null,"direction":null,"additional":"2nd fully furnished","landmark":"somvarpeth","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":12500000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"174","type":"Flat","area":"Bhagyanagar","size":"2400 sqft","price":"1.40cr","legal":null,"direction":null,"additional":"Fully furnished","landmark":null,"date":"unverified date","type_norm":"Flat","price_val":14000000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"175","type":"Flat","area":"Bhagyanagar","size":"3300sqft","price":"1.70cr","legal":"Builder floor","direction":"West","additional":"4bhk, with club house","landmark":"Ram mandir","date":"2026-05-05 00:00:00","type_norm":"Flat","price_val":17000000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"176","type":"plot","area":"bhagyanagar","size":"40*60","price":"1.80cr","legal":"Na cts","direction":"North","additional":null,"landmark":"near by 9th cross","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":18000000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"177","type":"Flat","area":"Bhagyanagar","size":"3200sqft","price":"1.80cr","legal":null,"direction":"east","additional":"duplex 4bhk penthouse","landmark":"2nd cross","date":"pending","type_norm":"Flat","price_val":18000000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"178","type":"plot","area":"bhagyanagar","size":"40*60","price":"2.20cr","legal":"na cts","direction":"west","additional":null,"landmark":"Near harimandir","date":"2026-04-29 00:00:00","type_norm":"Plot","price_val":22000000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"179","type":"Bunglow","area":"Bhagyanagar","size":"40*60","price":"2.25cr","legal":"na cts","direction":"north","additional":"duplex 4 bhk 15 years old","landmark":"9th cross","date":"2026-04-23 00:00:00","type_norm":"Bungalow","price_val":22500000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"180","type":"bunglow","area":"bhagyanagar","size":"40*60","price":"2.65cr","legal":"na cts","direction":"west","additional":"4bhk","landmark":"3rd cross","date":"2026-04-29 00:00:00","type_norm":"Bungalow","price_val":26500000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"181","type":"bunglow","area":"bhagyanagar","size":"40*60","price":"2.80cr","legal":"Na cts layout","direction":"west","additional":"2 floor 4bhk 10 years old","landmark":"Near by 4th cross","date":"2026-04-29 00:00:00","type_norm":"Bungalow","price_val":28000000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"182","type":"Flat","area":"Bhagyanagar","size":"700 sqft","price":"28 lakhs","legal":null,"direction":"North","additional":"2 bhk 3 rd floor,15 years, no lift","landmark":null,"date":"2026-05-05 00:00:00","type_norm":"Flat","price_val":2800000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"183","type":"PLOT","area":"bhagyanagar","size":"40*60","price":"2cr","legal":"na cts","direction":"west","additional":null,"landmark":"6th cross","date":"2026-04-29 00:00:00","type_norm":"Plot","price_val":20000000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"184","type":"Plot","area":"bhagyanagar","size":"50*75","price":"3.5cr","legal":"Na cts","direction":"north","additional":null,"landmark":"first cross","date":"2026-05-02 00:00:00","type_norm":"Plot","price_val":35000000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"185","type":"bunglow","area":"bhagyanagar","size":"50*50","price":"3cr","legal":"Na cts layout","direction":"west","additional":"2floor 4bhk","landmark":null,"date":"2026-04-29 00:00:00","type_norm":"Bungalow","price_val":30000000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"186","type":"bunglow","area":"bhagyanagar","size":"50*50","price":"3cr","legal":"Na cts layout","direction":"west","additional":"2floor 4bhk","landmark":null,"date":"2026-04-29 00:00:00","type_norm":"Bungalow","price_val":30000000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"187","type":"Flat","area":"Bhagyanagar","size":"2,3bhk","price":"4200₹ per sqft","legal":null,"direction":null,"additional":"1276sqft 1045sqfy 760sqft 1bhk","landmark":"1st cross","date":"2026-05-02 00:00:00","type_norm":"Flat","price_val":4200,"price_unit":"per_sqft","area_norm":"Bhagyanagar"},{"sn":"188","type":"Flat","area":"Bhagyanagar","size":"1050 sqft","price":"45 Lakhs","legal":null,"direction":"South door East","additional":"2 BHK, semi furnished","landmark":"1 st cross","date":"2026-04-22 00:00:00","type_norm":"Flat","price_val":4500000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"189","type":"Flat","area":"Bhagyanagar","size":"2,3bhk","price":"4500 per sqft","legal":null,"direction":null,"additional":"1693sqft 1669sqft 3bhk, 2 flat per floor, one flat available very floor, function, basement parking","landmark":null,"date":"2026-05-05 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Bhagyanagar"},{"sn":"190","type":"Flat","area":"Bhagyanagar","size":"1690sqft","price":"4500rs per sqft","legal":null,"direction":"nort and east","additional":"3rd floor 1 units available","landmark":"9th cross near ganesh temple","date":"2026-05-05 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Bhagyanagar"},{"sn":"191","type":"plot","area":"bhagyanagar","size":"55*112","price":"5.5cr","legal":"na cts","direction":"west","additional":null,"landmark":"near katwa office 7th cross","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":55000000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"192","type":"Plot","area":"Bhagyanagar","size":"16.5 G","price":"70L per","legal":"na cts","direction":"north east corner","additional":null,"landmark":"10th cross","date":"2026-04-20 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"193","type":"PLOT","area":"bhagyanagar","size":"7 gunta","price":"70L per gunta","legal":"na cts","direction":"west","additional":null,"landmark":"6th cross","date":"2026-04-29 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"per_gunta","area_norm":"Bhagyanagar"},{"sn":"194","type":"flat","area":"bhagyanagar","size":"1875sqft","price":"75L","legal":null,"direction":null,"additional":"ground floor east door","landmark":"9th cross","date":"2026-04-17 00:00:00","type_norm":"Flat","price_val":7500000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"195","type":"flat","area":"bhagyanagar","size":"1750sqft","price":null,"legal":null,"direction":"north","additional":"3bhk semi furnished 1st floor with lift 10 years old","landmark":null,"date":"2026-05-14 00:00:00","type_norm":"Flat","price_val":null,"price_unit":null,"area_norm":"Bhagyanagar"},{"sn":"196","type":"Bunglow","area":"Bhagyanagar","size":"40*60","price":"9353612975","legal":"Na cts","direction":"East","additional":"4bhk Duplex 10 years old","landmark":"3rd cross","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":9353612975,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"197","type":"Plot","area":"Bhagyanagar","size":"52*58","price":"1.35cr","legal":"Na layout","direction":"North","additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":13500000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"198","type":"Bunglow","area":"Bhagyanagar","size":"47*57","price":"1.80cr","legal":"Na CTS","direction":"North","additional":"Duplex fully furnished bunglow 3bhk","landmark":null,"date":"2026-05-06 00:00:00","type_norm":"Bungalow","price_val":18000000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"199","type":"Plot","area":"Bhagyanagar","size":"40*60","price":"1.80cr","legal":"Na cts","direction":"East","additional":null,"landmark":"9th cross","date":"2026-05-06 00:00:00","type_norm":"Plot","price_val":18000000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"200","type":"Plot","area":"Bhagyanagar","size":"5500sqft","price":"2.65cr","legal":"Na layout cts","direction":"West","additional":null,"landmark":"Bhagaynagar 10th cross","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":26500000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"201","type":"Flat","area":"Bhagyanagar","size":"740sqft","price":"35L","legal":null,"direction":null,"additional":"3 years old 2bhk","landmark":"9th cross","date":"2026-04-30 00:00:00","type_norm":"Flat","price_val":3500000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"202","type":"Flat","area":"Bhagyanagar","size":"870sqft","price":"37L","legal":null,"direction":null,"additional":"3rd floor lift available 2bhk 10 years old, two wheeler parking only","landmark":"3rd cross","date":"2026-04-17 00:00:00","type_norm":"Flat","price_val":3700000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"203","type":"Flat","area":"Bhagyanagar","size":"2-3bhk","price":"4500₹ per sqft","legal":"Front facing 3 BHK availar","direction":null,"additional":"1100sqft 2bhk and 1600 sqft 3bhk","landmark":null,"date":"2026-05-06 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Bhagyanagar"},{"sn":"204","type":"Flat","area":"Bhagyanagar","size":"2,3bhk","price":"4700₹","legal":null,"direction":null,"additional":"2bhk 1120 sqft 3bhk 1252","landmark":"3rd cross","date":"2026-05-06 00:00:00","type_norm":"Flat","price_val":4700,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"205","type":"Flat","area":"Bhagyanagar","size":"1375sqft","price":"4800₹ per sqft","legal":null,"direction":"Front Facing fully furnished 7 years old","additional":"3bhk 4th floor 7 years old","landmark":"5th cross","date":"pending","type_norm":"Flat","price_val":4800,"price_unit":"per_sqft","area_norm":"Bhagyanagar"},{"sn":"206","type":"Flat","area":"Bhagyanagar","size":"3bhk","price":"5500 per sqft","legal":"One flat per floor","direction":null,"additional":"Possestion 2026 may fully furnished flat. One flat per floor. 1644 sqft flats 3bhk","landmark":"9th cross","date":"2026-05-06 00:00:00","type_norm":"Flat","price_val":5500,"price_unit":"per_sqft","area_norm":"Bhagyanagar"},{"sn":"207","type":"Plot","area":"Bhagyanagar","size":"40*60","price":"60L per gunta","legal":"Na cts","direction":"South","additional":null,"landmark":"9th cross pauskar layout","date":"2026-05-06 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"per_gunta","area_norm":"Bhagyanagar"},{"sn":"208","type":"Plot","area":"Bhagyanagar","size":"60*60","price":"60L per gunta","legal":"Na cts","direction":"South","additional":null,"landmark":"9th cross pauskar layout","date":"2026-05-06 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"per_gunta","area_norm":"Bhagyanagar"},{"sn":"209","type":"Flat","area":"Bhagyanagar","size":"1100 sqft","price":"62L","legal":null,"direction":"North","additional":"Fully furnish ground floor flat 2bhk 7 years old apartment","landmark":"9th cross","date":"2026-05-02 00:00:00","type_norm":"Flat","price_val":6200000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"210","type":"Flat","area":"Bhagyanagar","size":null,"price":"89L","legal":null,"direction":null,"additional":"Ready to occupy 6th floor","landmark":null,"date":"pending","type_norm":"Flat","price_val":8900000,"price_unit":"total","area_norm":"Bhagyanagar"},{"sn":"211","type":"Plot","area":"Bhagyanagar 1st cross","size":"5280sqft","price":"65L per sqft","legal":null,"direction":null,"additional":"5flats G+2 constructed in 1987 1800sqft flats","landmark":"near marathi school","date":"pending","type_norm":"Plot","price_val":6500000,"price_unit":"per_sqft","area_norm":"Bhagyanagar 1st Cross"},{"sn":"212","type":"Flat","area":"Bhagyanagar 3rd cross.","size":"2573sqft","price":"4200₹ per sqft","legal":"Duplex","direction":null,"additional":null,"landmark":null,"date":"2026-05-02 00:00:00","type_norm":"Flat","price_val":4200,"price_unit":"per_sqft","area_norm":"Bhagyanagar 3rd Cross."},{"sn":"213","type":"plot","area":"bhagyangar","size":"32*65","price":"1.05cr","legal":"na cts","direction":"north","additional":null,"landmark":"near ambica township 9th cross","date":"pending","type_norm":"Plot","price_val":10500000,"price_unit":"total","area_norm":"Bhagyangar"},{"sn":"214","type":"Bunglow","area":"bhagyangar","size":"34*40","price":"1.65cr","legal":"na cts kjp","direction":null,"additional":"60k current rent 11 rooms gf 15 years ff 4 years","landmark":null,"date":"2026-04-30 00:00:00","type_norm":"Bungalow","price_val":16500000,"price_unit":"total","area_norm":"Bhagyangar"},{"sn":"215","type":"Plot","area":"Bhagyangar","size":"60*60","price":"1.90cr","legal":"na cts","direction":null,"additional":null,"landmark":"in pauskar layout, 9th cross","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":19000000,"price_unit":"total","area_norm":"Bhagyangar"},{"sn":"216","type":"Flat","area":"Bhagyangar","size":"2000sqft","price":"5000₹ per sqft","legal":null,"direction":null,"additional":"penthouse","landmark":"2 rd cross","date":"2026-05-02 00:00:00","type_norm":"Flat","price_val":5000,"price_unit":"per_sqft","area_norm":"Bhagyangar"},{"sn":"217","type":"Flat","area":"bhagyangar","size":"1150sqft","price":"54L","legal":null,"direction":null,"additional":"2bhk furnished 10 years located in first floor","landmark":"near city hall","date":"2026-04-15 00:00:00","type_norm":"Flat","price_val":5400000,"price_unit":"total","area_norm":"Bhagyangar"},{"sn":"218","type":"Flat","area":"bhagyangar","size":"2150sqft","price":"5500 per sqft","legal":null,"direction":null,"additional":"2156sqft 3bhk onw floor two flats","landmark":"10th cross","date":"2026-05-02 00:00:00","type_norm":"Flat","price_val":5500,"price_unit":"per_sqft","area_norm":"Bhagyangar"},{"sn":"219","type":"flat","area":"bhagyangar","size":"1270sqft","price":"75L","legal":null,"direction":null,"additional":"2bhk fully furnished","landmark":"1st cross","date":"2026-04-30 00:00:00","type_norm":"Flat","price_val":7500000,"price_unit":"total","area_norm":"Bhagyangar"},{"sn":"220","type":"flat","area":"bhagyangar","size":"1270 sqft","price":"75L","legal":null,"direction":null,"additional":"3rd floor fuly furnished","landmark":"1st cross","date":"2026-05-06 00:00:00","type_norm":"Flat","price_val":7500000,"price_unit":"total","area_norm":"Bhagyangar"},{"sn":"221","type":"flat","area":"bhagyangar","size":"1031sqft","price":"75L","legal":null,"direction":null,"additional":"4th floor with additional 250sqft soace and furnished and lift available constructed in 2010","landmark":"4th cross","date":"22nd may confirm","type_norm":"Flat","price_val":7500000,"price_unit":"total","area_norm":"Bhagyangar"},{"sn":"222","type":"bunglow","area":"bhandur galli","size":"20*80","price":"1.65cr","legal":"na","direction":"south plot east door","additional":"g+2 5 bhk12 years old","landmark":null,"date":"2026-05-10 00:00:00","type_norm":"Bungalow","price_val":16500000,"price_unit":"total","area_norm":"Bhandur Galli"},{"sn":"223","type":"Bunglow","area":"Bhandur Galli","size":"14*85","price":"50 lakhs","legal":null,"direction":"South","additional":"Duplex, 50 yr's old","landmark":"near Kapileshwar temple","date":"2026-04-20 00:00:00","type_norm":"Bungalow","price_val":5000000,"price_unit":"total","area_norm":"Bhandur Galli"},{"sn":"224","type":"Flat","area":"Bharat nagar","size":"550sqft","price":"22L","legal":null,"direction":null,"additional":"1bhk flats","landmark":null,"date":"2026-05-06 00:00:00","type_norm":"Flat","price_val":2200000,"price_unit":"total","area_norm":"Bharat Nagar"},{"sn":"225","type":"Plot","area":"Bhavani nagar","size":"50*80","price":"1.10cr","legal":"Na layout","direction":"East","additional":null,"landmark":"in watve estate","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":11000000,"price_unit":"total","area_norm":"Bhavani Nagar"},{"sn":"226","type":"Plot","area":"Bhavani Nagar","size":"24 Gunta","price":"2.4cr","legal":null,"direction":null,"additional":"Agricultural land","landmark":null,"date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":24000000,"price_unit":"total","area_norm":"Bhavani Nagar"},{"sn":"227","type":"Plot","area":"bhavani nagar","size":"30*45","price":"21L","legal":"computer utara subregister","direction":"north","additional":null,"landmark":"Near joshi school","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":2100000,"price_unit":"total","area_norm":"Bhavani Nagar"},{"sn":"228","type":"Plot","area":"bhavani nagar","size":"30*40","price":"24L","legal":"computer utara subregister","direction":"east","additional":null,"landmark":"Near joshi school","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":2400000,"price_unit":"total","area_norm":"Bhavani Nagar"},{"sn":"229","type":"Plot","area":"bhavani nagar","size":"30*40","price":"30L","legal":"computer utara subregister","direction":"north","additional":null,"landmark":"Near joshi school","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":3000000,"price_unit":"total","area_norm":"Bhavani Nagar"},{"sn":"230","type":"Plot","area":"bhavani nagar","size":"24*95","price":"40L","legal":"computer utara subregister","direction":"east","additional":null,"landmark":"Near joshi school","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":4000000,"price_unit":"total","area_norm":"Bhavani Nagar"},{"sn":"231","type":"Plot","area":"bhavani nagar","size":"33*83","price":"40L","legal":"computer utara subregister","direction":"east","additional":null,"landmark":"Near joshi school","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":4000000,"price_unit":"total","area_norm":"Bhavani Nagar"},{"sn":"232","type":"Plot","area":"Bhavani nagar","size":"30x40","price":"45L","legal":"na layout","direction":"East","additional":null,"landmark":"Near Hangout hotel","date":"pending","type_norm":"Plot","price_val":4500000,"price_unit":"total","area_norm":"Bhavani Nagar"},{"sn":"233","type":"Plot","area":"bhavani nagar","size":"40*60","price":"55L","legal":null,"direction":null,"additional":null,"landmark":"NEAR JOSHI SCHOOL","date":"2026-05-12 00:00:00","type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Bhavani Nagar"},{"sn":"234","type":"Bunglow","area":"Bhavani nagar","size":"30*40","price":"75L","legal":"b khata subregister","direction":"south plot","additional":"2bhk+1bhk+1bhk 8 years old","landmark":null,"date":"2026-05-06 00:00:00","type_norm":"Bungalow","price_val":7500000,"price_unit":"total","area_norm":"Bhavani Nagar"},{"sn":"235","type":"Plot","area":"Bhavani nagar","size":"1 gunta","price":null,"legal":"Na layout","direction":null,"additional":null,"landmark":"near joshi school","date":"pending","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Bhavani Nagar"},{"sn":"236","type":"Joshi School","area":"Bhavani Nagar","size":"30*40","price":"32L","legal":"Na b khata with subregister","direction":"South","additional":null,"landmark":"Near joshi school","date":"2026-04-18 00:00:00","type_norm":"Joshi School","price_val":3200000,"price_unit":"total","area_norm":"Bhavani Nagar"},{"sn":"237","type":"Bunglow","area":"Bicchu galli","size":"20*20","price":"50L","legal":"Na CTS","direction":"West","additional":"New 15k rent g+2 ground commercial hall, first floor 1bhk, 2nd floor 1bhk","landmark":"Near rice mill","date":"4th april","type_norm":"Bungalow","price_val":5000000,"price_unit":"total","area_norm":"Bicchu Galli"},{"sn":"238","type":"Plot","area":"BK Kangrali","size":"42*150 (5 guntas)","price":"80L","legal":"Na","direction":"North","additional":null,"landmark":"Vishnu galli","date":"pending","type_norm":"Plot","price_val":8000000,"price_unit":"total","area_norm":"Bk Kangrali"},{"sn":"239","type":"Block Commercial","area":"Bogarves","size":"370sqft","price":"1.2cr","legal":null,"direction":null,"additional":"with furniture, 40k rent","landmark":"in shanbagh chambers","date":"2026-05-06 00:00:00","type_norm":"Commercial","price_val":12000000,"price_unit":"total","area_norm":"Bogarves"},{"sn":"240","type":"Flat","area":"Bouxite road","size":"1000 sqft","price":"45 lakhs","legal":null,"direction":"East- North","additional":"2 BHK 3 falts available","landmark":"Near UK mall","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":4500000,"price_unit":"total","area_norm":"Bouxite Road"},{"sn":"241","type":"Jv","area":"Boxite Road","size":"14 plus","price":null,"legal":null,"direction":null,"additional":"Com 50-50 , Resi 40-60 ,Refundable 50 lakhs , Non refundable 30 lakhs","landmark":"near hindalga","date":"2026-05-09 00:00:00","type_norm":"Jv","price_val":null,"price_unit":null,"area_norm":"Boxite Road"},{"sn":"242","type":"Jv","area":"Boxite Road","size":"51*35","price":null,"legal":null,"direction":null,"additional":"Com 50-50 , Resi 40-60 ,Refundable 50 lakhs , Non refundable 30 lakhs","landmark":"near hindalga","date":"2026-05-09 00:00:00","type_norm":"Jv","price_val":null,"price_unit":null,"area_norm":"Boxite Road"},{"sn":"243","type":"Plot","area":"Channama nagar","size":"30*49","price":"55 lakhs","legal":"NA KJP","direction":"east","additional":null,"landmark":"Paravati nagar","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Channama Nagar"},{"sn":"244","type":"Plot","area":"Channamanagar","size":"40*60","price":"1.30 cr.","legal":"NA Layout CTS","direction":"North","additional":null,"landmark":"II nd stage","date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":13000000,"price_unit":"total","area_norm":"Channamanagar"},{"sn":"245","type":"flat","area":"Chennama nagar","size":"2350sqft","price":"1.01cr","legal":null,"direction":null,"additional":"duplex 3bhk on ground floor 8 years old fully furnished","landmark":null,"date":"2026-05-08 00:00:00","type_norm":"Flat","price_val":10100000,"price_unit":"total","area_norm":"Chennama Nagar"},{"sn":"246","type":"flat","area":"Chennama nagar","size":"2350sqft","price":"1.01cr","legal":null,"direction":null,"additional":"duplex 3bhk on ground floor 8 years old fully furnished","landmark":null,"date":"2026-05-08 00:00:00","type_norm":"Flat","price_val":10100000,"price_unit":"total","area_norm":"Chennama Nagar"},{"sn":"247","type":"Flat","area":"Chennama nagar","size":"2350sqft","price":"1.01r","legal":null,"direction":null,"additional":"duplex 3 bhk on ground floor 8 years old fully furnished","landmark":null,"date":"2026-05-02 00:00:00","type_norm":"Flat","price_val":1.01,"price_unit":"total","area_norm":"Chennama Nagar"},{"sn":"248","type":"bunglow","area":"Chennama nagar","size":"30*40","price":"1.20cr","legal":"na cts","direction":"East","additional":"GF hall and garrage and 2bhk FF 2bhk SF 2bhk","landmark":null,"date":"2026-05-10 00:00:00","type_norm":"Bungalow","price_val":12000000,"price_unit":"total","area_norm":"Chennama Nagar"},{"sn":"249","type":"plot","area":"chennama nagar","size":"40*60","price":"1.30cr","legal":"na cts","direction":"east","additional":null,"landmark":"near sbi bank","date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":13000000,"price_unit":"total","area_norm":"Chennama Nagar"},{"sn":"250","type":"Bunglow","area":"Chennama nagar","size":"30*60","price":"1.45cr","legal":"Na cts","direction":"East","additional":null,"landmark":"Near sbi","date":"2026-04-07 00:00:00","type_norm":"Bungalow","price_val":14500000,"price_unit":"total","area_norm":"Chennama Nagar"},{"sn":"251","type":"Bunglow","area":"Chennama nagar","size":"40*60","price":"2.25cr","legal":"na cts","direction":"north","additional":"Triplex bunglow with 3100 sqft constrcution three floors. 2006 constrcution","landmark":"near water tank sbi bank","date":"2026-04-11 00:00:00","type_norm":"Bungalow","price_val":22500000,"price_unit":"total","area_norm":"Chennama Nagar"},{"sn":"252","type":"plot","area":"chennama nagar","size":"20 gunta","price":"30L per gunta","legal":null,"direction":"north","additional":null,"landmark":"near jain college","date":"2026-04-18 00:00:00","type_norm":"Plot","price_val":3000000,"price_unit":"per_gunta","area_norm":"Chennama Nagar"},{"sn":"253","type":"Flat","area":"Chennama nagar","size":null,"price":"4500 per sqft","legal":null,"direction":null,"additional":"2bhk 3bhk 1400sqft Possesion in december 2026","landmark":"near 3rd gate","date":"2026-05-06 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Chennama Nagar"},{"sn":"254","type":"Flat","area":"Chennama nagar","size":"2,3bhk","price":"4500₹ per sqft","legal":null,"direction":null,"additional":"1340 3bhk, 1063 2bhk possestion in 2026 end","landmark":"near native hotel","date":"2026-04-18 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Chennama Nagar"},{"sn":"255","type":"Plot","area":"Chennama nagar","size":"9.5Gunta","price":"65 lakh per","legal":"Na layout","direction":"South","additional":null,"landmark":"nearby native hotel","date":"2026-04-15 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Chennama Nagar"},{"sn":"256","type":"Plot","area":"Chennama nagar","size":"10 gunta","price":"6cr","legal":"Na CTS","direction":null,"additional":null,"landmark":"Near garden","date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":60000000,"price_unit":"total","area_norm":"Chennama Nagar"},{"sn":"257","type":"Bunglow","area":"Chennama nagar","size":"25*70","price":"85L","legal":"NA CTS","direction":"NORTH","additional":"15 years old duplex hall+ kitcheb and first floor2bhk","landmark":"near jain school","date":"2026-04-04 00:00:00","type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Chennama Nagar"},{"sn":"258","type":"Block Commercial","area":"chennama nagar","size":"2995sqft","price":null,"legal":null,"direction":null,"additional":"ground floor","landmark":"near panjurli","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Chennama Nagar"},{"sn":"259","type":"Plot","area":"Chennama Nagar","size":"40*60","price":"1.60cr","legal":"Na CTS","direction":"South","additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":16000000,"price_unit":"total","area_norm":"Chennama Nagar"},{"sn":"260","type":"Plot","area":"Chennama Nagar","size":"5 gunta","price":"3.5cr","legal":"Na CTS","direction":"South west cornern","additional":"On double road","landmark":"Near Jain heritage school","date":"2026-05-06 00:00:00","type_norm":"Plot","price_val":35000000,"price_unit":"total","area_norm":"Chennama Nagar"},{"sn":"261","type":"Plot","area":"Chennama Nagar","size":"9 gunta","price":"62L per gunta","legal":"Na CTS","direction":"South","additional":null,"landmark":"Near hp office","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":6200000,"price_unit":"per_gunta","area_norm":"Chennama Nagar"},{"sn":"262","type":"Plot","area":"Chickodi","size":"6 gunta 60*110","price":"1.7cr","legal":"Na kjp","direction":"South","additional":null,"landmark":"300 meters from kle college","date":"2026-04-22 00:00:00","type_norm":"Plot","price_val":17000000,"price_unit":"total","area_norm":"Chickodi"},{"sn":"263","type":"Layout","area":"Chickodi","size":"3.5 acres","price":"16cr","legal":"Na kjp","direction":null,"additional":"65 plots","landmark":null,"date":"pending","type_norm":"Layout","price_val":160000000,"price_unit":"total","area_norm":"Chickodi"},{"sn":"264","type":"Bunglow","area":"Chidambar nagar","size":"40x60","price":"1.60cr","legal":"na cts buda","direction":"west","additional":"2bhk 12k current rent","landmark":"4th cross","date":"2026-04-22 00:00:00","type_norm":"Bungalow","price_val":16000000,"price_unit":"total","area_norm":"Chidambar Nagar"},{"sn":"265","type":"Flat","area":"Chidambar nagar","size":null,"price":"4800 persqft","legal":"no gst","direction":null,"additional":"2bhk and 3bhk 1200sqft, 3bhk 1360sqft, 3bhk 1230 sqft","landmark":null,"date":null,"type_norm":"Flat","price_val":4800,"price_unit":"total","area_norm":"Chidambar Nagar"},{"sn":"266","type":"Bunglow","area":"Chidambar Nagar","size":"40*60","price":"2.40cr","legal":"Na layout cts","direction":"East facing","additional":"Ground floor 2bhk first floor 3bhk internal stairs 20 years old","landmark":"Near durga swimming pool","date":"2026-04-22 00:00:00","type_norm":"Bungalow","price_val":24000000,"price_unit":"total","area_norm":"Chidambar Nagar"},{"sn":"267","type":"Commercial+Residential","area":"Chidambar Nagar","size":"1 gunta plot","price":"1.65cr","legal":"Na CTS","direction":"South west corner","additional":"Gf 700 sqft commercial, 1st, 2nd and 3rd 2 BHK Flats fully furnished, fourth floor single room penthouse plus covered terrace","landmark":"Near garden","date":"pending","type_norm":"Commercial","price_val":16500000,"price_unit":"total","area_norm":"Chidambar Nagar"},{"sn":"268","type":"Bunglow","area":"Chidambar Nagar","size":"Front 8*75, length, 25 back side","price":"80L","legal":"Na CTS","direction":"East","additional":"2 meters 2 borewells, 9 years G+2 2500sqft, 1rk+1bhk+1bhk, 20k rent expected","landmark":"Sv road","date":"2026-04-06 00:00:00","type_norm":"Bungalow","price_val":8000000,"price_unit":"total","area_norm":"Chidambar Nagar"},{"sn":"269","type":"Plot","area":"Chikbagewadi","size":"2346sqft","price":"25L","legal":"na cts","direction":"north","additional":null,"landmark":"Opp high school","date":"2026-04-22 00:00:00","type_norm":"Plot","price_val":2500000,"price_unit":"total","area_norm":"Chikbagewadi"},{"sn":"270","type":"Bunglow","area":"Chougulewadi","size":"32*52","price":"1.6cr","legal":"Na layout cts","direction":"North east corner","additional":"Ground 2bhk first floor 2bhk 20 years old","landmark":"Near kaivalya yog mandir","date":"2026-04-22 00:00:00","type_norm":"Bungalow","price_val":16000000,"price_unit":"total","area_norm":"Chougulewadi"},{"sn":"271","type":"Flat","area":"Chougulewadi","size":"1150sqft","price":"7th floor","legal":null,"direction":null,"additional":null,"landmark":"Lotus","date":null,"type_norm":"Flat","price_val":7,"price_unit":"total","area_norm":"Chougulewadi"},{"sn":"272","type":"plot","area":"city","size":"12*100","price":"1.10cr","legal":"Na CTS","direction":"north","additional":null,"landmark":"fulbag galli","date":"2026-04-29 00:00:00","type_norm":"Plot","price_val":11000000,"price_unit":"total","area_norm":"City"},{"sn":"273","type":"Block Commercial","area":"city","size":"1800sqft","price":"1.1cr","legal":null,"direction":null,"additional":"7 blocks of 25K current rent and with terrace rights you can construct above , located on first floor 5 years","landmark":"kotwal galli","date":"pending","type_norm":"Commercial","price_val":11000000,"price_unit":"total","area_norm":"City"},{"sn":"274","type":"Bunglow","area":"City","size":"40*70","price":"1.40cr","legal":"na cts","direction":"south","additional":null,"landmark":"tashildar galli","date":null,"type_norm":"Bungalow","price_val":14000000,"price_unit":"total","area_norm":"City"},{"sn":"275","type":"Block commercial","area":"City","size":"2562 sqft","price":"16k per sqft","legal":null,"direction":null,"additional":"Existing rent of 1.4 lakhs per month","landmark":"Near rto circle Kirti hotel","date":"2026-05-06 00:00:00","type_norm":"Commercial","price_val":16000,"price_unit":"per_sqft","area_norm":"City"},{"sn":"276","type":"Commercial","area":"city","size":null,"price":"18cr","legal":null,"direction":null,"additional":"9 lakh current rent","landmark":null,"date":"5th nov","type_norm":"Commercial","price_val":180000000,"price_unit":"total","area_norm":"City"},{"sn":"277","type":"Commercial","area":"City","size":"28*100","price":"2.50cr","legal":"na cts","direction":"west","additional":null,"landmark":"godhali galli","date":"2026-04-30 00:00:00","type_norm":"Commercial","price_val":25000000,"price_unit":"total","area_norm":"City"},{"sn":"278","type":"Commercial","area":"City","size":"15*33","price":"35L","legal":"na cts","direction":"East","additional":"14k current rent, 1bhk+2 rooms 2 block 20 years old","landmark":"khanjar galli","date":"2026-05-06 00:00:00","type_norm":"Commercial","price_val":3500000,"price_unit":"total","area_norm":"City"},{"sn":"279","type":"plotable","area":"City","size":"56 gunta","price":"5.60cr","legal":null,"direction":null,"additional":null,"landmark":"near new bhaji market","date":"2026-04-23 00:00:00","type_norm":"Plotable Land","price_val":56000000,"price_unit":"total","area_norm":"City"},{"sn":"280","type":"Block commercial","area":"City","size":"185sqft","price":"50L","legal":null,"direction":null,"additional":"ground floor","landmark":"near bhadkal galli","date":"2026-04-06 00:00:00","type_norm":"Commercial","price_val":5000000,"price_unit":"total","area_norm":"City"},{"sn":"281","type":"Flat","area":"city","size":"1080sqft","price":"55L","legal":null,"direction":null,"additional":"fully furnished","landmark":"ganachari galli","date":"2026-04-27 00:00:00","type_norm":"Flat","price_val":5500000,"price_unit":"total","area_norm":"City"},{"sn":"282","type":"Commercial","area":"city","size":"45*150","price":"6.50cr","legal":null,"direction":null,"additional":null,"landmark":"in ravivar peth","date":"2026-05-10 00:00:00","type_norm":"Commercial","price_val":65000000,"price_unit":"total","area_norm":"City"},{"sn":"283","type":"bunglow","area":"city","size":"16*40","price":"75L","legal":null,"direction":"east","additional":"3 Floor 3bhk","landmark":"near basavan galli","date":"2026-04-11 00:00:00","type_norm":"Bungalow","price_val":7500000,"price_unit":"total","area_norm":"City"},{"sn":"284","type":"bunglow","area":"city","size":"15*60","price":"1.50cr","legal":"Na cts layout","direction":null,"additional":"Duplex 15 years old commercial","landmark":"chavat galli","date":"2026-05-02 00:00:00","type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"City"},{"sn":"285","type":"bunglow","area":"city","size":"15*60","price":"1.50cr","legal":"Na cts layout","direction":null,"additional":"Duplex 15 years old commercial","landmark":"chavat galli","date":"2026-05-02 00:00:00","type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"City"},{"sn":"286","type":"bunglow","area":"city","size":"15*60","price":"1.50cr","legal":"Na cts layout","direction":null,"additional":"Duplex 15 years old commercial","landmark":"chavat galli","date":"2026-05-02 00:00:00","type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"City"},{"sn":"287","type":"Block commercial","area":"City","size":"210sqft","price":"27L","legal":null,"direction":null,"additional":"First floor","landmark":"Near unique communication","date":"2026-04-28 00:00:00","type_norm":"Commercial","price_val":2700000,"price_unit":"total","area_norm":"City"},{"sn":"288","type":"Block commercial","area":"City","size":"2562sqft","price":null,"legal":null,"direction":null,"additional":null,"landmark":"Near rto circle Kirti hotel","date":"2026-05-07 00:00:00","type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"City"},{"sn":"289","type":"Bunglow","area":"City bhandur galli","size":"20x80","price":"1.60cr","legal":"na cts","direction":"south","additional":"g+2 newly renovated 4bhk, first floor car parking. hall, kitchen bedroom,3 bedroom second floor, function hall on 2nd floor 3000 sqft construction 2012 constrcution","landmark":null,"date":"2026-04-22 00:00:00","type_norm":"Bungalow","price_val":16000000,"price_unit":"total","area_norm":"City Bhandur Galli"},{"sn":"290","type":"Commercial","area":"City kamat galli","size":"11*110","price":"1.10cr","legal":null,"direction":null,"additional":null,"landmark":null,"date":"2026-04-22 00:00:00","type_norm":"Commercial","price_val":11000000,"price_unit":"total","area_norm":"City Kamat Galli"},{"sn":"291","type":"Block commercial","area":"City Khadebazar","size":"800 sqft","price":"1.65cr","legal":null,"direction":null,"additional":null,"landmark":"Sanyukt maharashtra chowk","date":"2026-04-23 00:00:00","type_norm":"Commercial","price_val":16500000,"price_unit":"total","area_norm":"City Khadebazar"},{"sn":"292","type":"Block Commercial","area":"City Kirloskar road","size":"10*26","price":"45L","legal":null,"direction":null,"additional":"Current ongoing rent 20k in basement","landmark":"Kirloskar road, near state bank","date":"2026-05-06 00:00:00","type_norm":"Commercial","price_val":4500000,"price_unit":"total","area_norm":"City Kirloskar Road"},{"sn":"293","type":"Block commercial","area":"City Maruti galli","size":"660 sqft","price":"1.30cr","legal":"30k current","direction":null,"additional":"Groundd floor 4 shops and first floor 1bhk","landmark":"Near wellness forever","date":"2026-05-06 00:00:00","type_norm":"Commercial","price_val":13000000,"price_unit":"total","area_norm":"City Maruti Galli"},{"sn":"294","type":"Bunglow","area":"City mujawar galli","size":"13.5*75.1","price":"75L","legal":"Na CTS","direction":"East","additional":"2bhk 2 years old car parking","landmark":"Near garden gate","date":"2026-04-09 00:00:00","type_norm":"Bungalow","price_val":7500000,"price_unit":"total","area_norm":"City Mujawar Galli"},{"sn":"295","type":"Flat","area":"City pangul galli","size":"1100sqft","price":"42L","legal":null,"direction":null,"additional":"3bhk 10 years old, 2nd floor located.","landmark":"Near ashwathama mandir","date":"2026-04-06 00:00:00","type_norm":"Flat","price_val":4200000,"price_unit":"total","area_norm":"City Pangul Galli"},{"sn":"296","type":"Flat","area":"City shanivar khoot","size":"350 sqft","price":"12L","legal":null,"direction":null,"additional":"15 years old 2nd floor 1bhk lift parking avialablr","landmark":"Near Hanuman sweets","date":"2026-05-06 00:00:00","type_norm":"Flat","price_val":1200000,"price_unit":"total","area_norm":"City Shanivar Khoot"},{"sn":"297","type":"Bunglow","area":"club road","size":"50*80","price":"4.25cr","legal":"Na CTS","direction":null,"additional":null,"landmark":"back Girias showromm","date":"pending","type_norm":"Bungalow","price_val":42500000,"price_unit":"total","area_norm":"Club Road"},{"sn":"298","type":"Flat","area":"Club Road","size":"1820 sqft","price":null,"legal":null,"direction":"East","additional":"Penthouse 3 BHK, 6000 per Sqft, 3 rd floor","landmark":null,"date":"2026-05-12 00:00:00","type_norm":"Flat","price_val":null,"price_unit":null,"area_norm":"Club Road"},{"sn":"299","type":"Flat","area":"Club Road","size":"2600 sqft","price":null,"legal":null,"direction":"East","additional":"Penthouse 3 BHK, 6000 per Sqft, 3 rd floor","landmark":null,"date":"2026-05-12 00:00:00","type_norm":"Flat","price_val":null,"price_unit":null,"area_norm":"Club Road"},{"sn":"300","type":"Commercial","area":"College road","size":"100*100","price":"17cr","legal":null,"direction":"West facing","additional":"4L current rent","landmark":"Near Adarsh palace","date":"2026-04-17 00:00:00","type_norm":"Commercial","price_val":170000000,"price_unit":"total","area_norm":"College Road"},{"sn":"301","type":"Commercial","area":"College road","size":"11 gunta","price":"20cr","legal":null,"direction":"West","additional":null,"landmark":"Opp rls college","date":"pending","type_norm":"Commercial","price_val":200000000,"price_unit":"total","area_norm":"College Road"},{"sn":"302","type":"Plot","area":"Congress road","size":"80*100","price":"5.5cr","legal":null,"direction":"East","additional":null,"landmark":null,"date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":55000000,"price_unit":"total","area_norm":"Congress Road"},{"sn":"303","type":"plotable","area":"desur","size":"60 gunta","price":"4L per gunta","legal":null,"direction":null,"additional":"300 meters from desur","landmark":null,"date":null,"type_norm":"Plotable Land","price_val":400000,"price_unit":"per_gunta","area_norm":"Desur"},{"sn":"304","type":"Plotable","area":"Dhamne","size":"21 Gunta","price":"2.5cr","legal":null,"direction":null,"additional":"Plotable","landmark":"Before ballary Nala.","date":"pending","type_norm":"Plotable Land","price_val":25000000,"price_unit":"total","area_norm":"Dhamne"},{"sn":"305","type":"Bunglow","area":"Dhamne road","size":"22*50","price":"65L","legal":"bond","direction":"west","additional":"2bhk","landmark":"near keb","date":"2026-04-10 00:00:00","type_norm":"Bungalow","price_val":6500000,"price_unit":"total","area_norm":"Dhamne Road"},{"sn":"306","type":"Plot with construction","area":"Dwarkha nagar","size":"26x58, 30x60, 30x71","price":null,"legal":null,"direction":"South all","additional":null,"landmark":"mandoli road","date":"2026-05-06 00:00:00","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Dwarkha Nagar"},{"sn":"307","type":"plot","area":"fortune colony","size":"40*60","price":"3600₹ per sqft","legal":"na cts","direction":null,"additional":null,"landmark":"in gadde layout behind surabhi hotel","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":3600,"price_unit":"per_sqft","area_norm":"Fortune Colony"},{"sn":"308","type":"Commercial","area":"Gandhi Nagar","size":"15*70","price":"1.1cr","legal":"NA CTS","direction":"North","additional":"Front 80 ft road, back side 30 ft road","landmark":"Opp Sankam Hotel","date":"2026-05-06 00:00:00","type_norm":"Commercial","price_val":11000000,"price_unit":"total","area_norm":"Gandhi Nagar"},{"sn":"309","type":"Commercial","area":"Gandhi nagar","size":"40*60","price":"2.8cr","legal":"Na layout cts","direction":null,"additional":"On main double road current 50K rental income","landmark":"Opp sankam hotel line","date":null,"type_norm":"Commercial","price_val":28000000,"price_unit":"total","area_norm":"Gandhi Nagar"},{"sn":"310","type":"Plot","area":"Gandhi Nagar Old","size":"16.5*115","price":"50 lakhs","legal":"Sub register","direction":"North","additional":null,"landmark":null,"date":"2026-01-05 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Gandhi Nagar Old"},{"sn":"311","type":"Commercial","area":"Gandhinagar","size":"15*70","price":"1.1cr","legal":"Na CTS","direction":"North","additional":null,"landmark":"Near sankam hotel","date":"2026-05-06 00:00:00","type_norm":"Commercial","price_val":11000000,"price_unit":"total","area_norm":"Gandhinagar"},{"sn":"312","type":"plot","area":"gandhinagar","size":"20*90","price":"50L","legal":"bond","direction":"north","additional":null,"landmark":"near solanki tractors","date":"4th april","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Gandhinagar"},{"sn":"313","type":"Bunglow","area":"Ganehspur","size":"30*40","price":"pending","legal":null,"direction":"North","additional":"2bhk non na plot with subregister kharedi","landmark":"Very close to Ganeshpur market","date":"pending","type_norm":"Bungalow","price_val":null,"price_unit":null,"area_norm":"Ganehspur"},{"sn":"314","type":"Jv","area":"Ganeshpur","size":"10 gunta","price":"1 day, 17:00:00","legal":"Na layout","direction":"North","additional":null,"landmark":"500 meters from petrol pump","date":"pending","type_norm":"Jv","price_val":1,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"315","type":"Bunglow","area":"Ganeshpur","size":"27*48","price":"1.08cr","legal":"na layout","direction":"East","additional":"3bhk duplex, kitchen fully furnished, pop rooms","landmark":"near petrol pump","date":"2026-04-26 00:00:00","type_norm":"Bungalow","price_val":10800000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"316","type":"bunglow","area":"Ganeshpur","size":"30*40","price":"1.10 CR","legal":null,"direction":"east","additional":null,"landmark":"near pipeline road","date":"2026-04-10 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"317","type":"bunglow","area":"Ganeshpur","size":"30*40","price":"1.10cr","legal":"Na layout buda","direction":"South","additional":"2floor duplex 3bhk 20 years old","landmark":"More super market","date":"2026-04-20 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"318","type":"bunglow","area":"ganeshpur","size":"27*48","price":"1.10cr","legal":"na","direction":"east","additional":"duplex 3bhk new constructionloan available through canara bank","landmark":"saraswati nagar","date":"2026-04-27 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"319","type":"bunglow","area":"ganeshpur","size":"27*48","price":"1.10cr","legal":"Na layout","direction":"east","additional":"3bhk","landmark":"sarawasti nagar","date":"2026-04-29 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"320","type":"Plotable","area":"Ganeshpur","size":"7 acre","price":"16cr","legal":null,"direction":null,"additional":"4 acres na 3 acres agricultural","landmark":null,"date":null,"type_norm":"Plotable Land","price_val":160000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"321","type":"Bunglow","area":"ganeshpur","size":"800sqft","price":"20L","legal":"computer subregister","direction":"west","additional":"2rooms plut attach washroom","landmark":"vaibhav colony","date":"pending","type_norm":"Bungalow","price_val":2000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"322","type":"Flat","area":"Ganeshpur","size":"840 sqft","price":"30 lakhs","legal":null,"direction":"East","additional":"2 bhk, 2 flats available","landmark":"Saraswati Nagar","date":"2026-05-09 00:00:00","type_norm":"Flat","price_val":3000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"323","type":"plot","area":"ganeshpur","size":"30*40","price":"35L","legal":"na and 11b","direction":null,"additional":"total 7 plots guter, tar road, current, borewell","landmark":null,"date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"324","type":"Plot","area":"ganeshpur","size":"30*40","price":"38 L","legal":"Only na","direction":"All","additional":null,"landmark":"in sainik nagar","date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":3800000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"325","type":"BUNGLOW","area":"ganeshpur","size":"15*45","price":"45L","legal":"B KHATA","direction":"NORTH","additional":"1BHK+2BHK NEW. BUILDING","landmark":"KRANRTI NAGAR","date":"2026-04-06 00:00:00","type_norm":"Bungalow","price_val":4500000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"326","type":"Bunglow","area":"Ganeshpur","size":"20*40","price":"45L","legal":"Na","direction":"north","additional":"G+1 2bhk+1bhk+1rk","landmark":"samrudhi colony","date":"2026-05-15 00:00:00","type_norm":"Bungalow","price_val":4500000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"327","type":"bunglow","area":"ganeshpur","size":"30*30","price":"47L","legal":null,"direction":null,"additional":"4 years old","landmark":"near kranti nagar","date":"2026-04-30 00:00:00","type_norm":"Bungalow","price_val":4700000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"328","type":"Block Commercial","area":"Ganeshpur","size":"1083sqft","price":"5000₹ per sqft","legal":null,"direction":null,"additional":"In Laxmi park apartment","landmark":"Ground floor with attached washroom","date":null,"type_norm":"Commercial","price_val":5000,"price_unit":"per_sqft","area_norm":"Ganeshpur"},{"sn":"329","type":"Bunglow","area":"Ganeshpur","size":"30*40","price":"55 lakhs","legal":"Sub register","direction":"East","additional":"3 houses 2 bhk","landmark":"Laxmi nagar , behind temple","date":"pending","type_norm":"Bungalow","price_val":5500000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"330","type":"Commercial","area":"Ganeshpur","size":"23 gunta","price":"55L per gunta","legal":"na layout","direction":"north","additional":null,"landmark":"neaer petrol pump","date":"2026-05-06 00:00:00","type_norm":"Commercial","price_val":5500000,"price_unit":"per_gunta","area_norm":"Ganeshpur"},{"sn":"331","type":"Bunglow","area":"Ganeshpur","size":"24*40","price":"57L","legal":"Bond","direction":null,"additional":"G+1 ground floor parking first floor 2bhk","landmark":"Ganeshpur","date":"2026-04-22 00:00:00","type_norm":"Bungalow","price_val":5700000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"332","type":"plot","area":"ganeshpur","size":"40*60","price":"75L","legal":"na layout","direction":"east","additional":null,"landmark":"near by syndicate bank","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"333","type":"plot","area":"ganeshpur","size":"40*60","price":"75L","legal":null,"direction":"east","additional":null,"landmark":"lingraj colony near syndicarte bank","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"334","type":"Bunglow","area":"ganeshpur","size":"30*40","price":"80L","legal":"Na cts","direction":"east","additional":"3 floor 2bhk+2bhk+2bhk 10 years old","landmark":"near samrudhi colony 2nd cros","date":"2026-04-22 00:00:00","type_norm":"Bungalow","price_val":8000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"335","type":"Bunglow","area":"Ganeshpur","size":"1600 sqft","price":"80L","legal":"Na layout","direction":"North","additional":"3bhk bunglow","landmark":null,"date":"pending","type_norm":"Bungalow","price_val":8000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"336","type":"Plot","area":"ganeshpur","size":"40*60","price":"85L","legal":"Na layout","direction":"east","additional":null,"landmark":"shree ram colony","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"337","type":"Bunglow","area":"Ganeshpur","size":"20*60","price":"90L","legal":"na layout","direction":null,"additional":"3bhk duplex 4 years old","landmark":"defence colony","date":"2026-04-13 00:00:00","type_norm":"Bungalow","price_val":9000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"338","type":"Bunglow","area":"Ganeshpur","size":"30*40","price":"95L","legal":"na kjp","direction":"west","additional":"Duplex 3bhk fully facn","landmark":"near by in mahalaxmi nagar","date":"2026-04-16 00:00:00","type_norm":"Bungalow","price_val":9500000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"339","type":"Plot","area":"Ganeshpur","size":"45*68","price":"95L","legal":null,"direction":"West","additional":null,"landmark":"in samarth colony","date":null,"type_norm":"Plot","price_val":9500000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"340","type":"plot","area":"ganeshpur","size":"40*60","price":null,"legal":"buda layout","direction":"north","additional":null,"landmark":"super market","date":"2026-04-11 00:00:00","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Ganeshpur"},{"sn":"341","type":"Bunglow","area":"Ganeshpur","size":"30*40","price":null,"legal":null,"direction":null,"additional":null,"landmark":"sarawasti nagar","date":"pending","type_norm":"Bungalow","price_val":null,"price_unit":null,"area_norm":"Ganeshpur"},{"sn":"342","type":"Bunglow","area":"Ganeshpur","size":"22*100","price":"1.1cr","legal":"Computer utara","direction":"North","additional":"2bhk 4 blocks with 4 car parking 7 years old, 25k current rent","landmark":"Laxmi nagar","date":"pending","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"343","type":"Bunglow","area":"Ganeshpur","size":"4.5 gunta","price":"2cr","legal":"Na layout","direction":null,"additional":"16 years 1bhk+3bhk +1Room.","landmark":"Ganesh temple","date":"2026-04-07 00:00:00","type_norm":"Bungalow","price_val":20000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"344","type":"Plot","area":"Ganeshpur","size":"30*45","price":"40L","legal":"na layout","direction":"West","additional":null,"landmark":"kranti nagar","date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":4000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"345","type":"Plot","area":"Ganeshpur","size":"20*40","price":"45L","legal":"Non-NA","direction":null,"additional":"2bhk single floor 6 months","landmark":"Near shivam Nagar to the left","date":"pending","type_norm":"Plot","price_val":4500000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"346","type":"Commercial","area":"Ganeshpur","size":"22.5 gunta","price":"50L per gunta","legal":"Na","direction":"north","additional":"on main road","landmark":"ganeshpur opposite medplus","date":"pending","type_norm":"Commercial","price_val":5000000,"price_unit":"per_gunta","area_norm":"Ganeshpur"},{"sn":"347","type":"Bunglow","area":"Ganeshpur","size":"25*30","price":"55L","legal":"Na layout","direction":"North west corner","additional":"Duplex 2bhk","landmark":"In mahalasa colony","date":"2026-04-10 00:00:00","type_norm":"Bungalow","price_val":5500000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"348","type":"plot","area":"Ganeshpur","size":"30*45 And 30*45","price":"65L per gunta","legal":"Na layout","direction":"east","additional":"2 plots available","landmark":null,"date":"2026-05-07 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"per_gunta","area_norm":"Ganeshpur"},{"sn":"349","type":"bunglow","area":"Ganeshpur","size":"20*30","price":"75L","legal":"Na boda layout","direction":null,"additional":"2floor GF 1bhk+1bhk","landmark":null,"date":"2026-04-24 00:00:00","type_norm":"Bungalow","price_val":7500000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"350","type":"Bunglow","area":"Ganeshpur","size":"30*40","price":"80L","legal":"Na layout","direction":"East","additional":"3 floor, 10 years old, 2bhk x3 floors","landmark":"Near chavan hospital, samruddhi Colony","date":"2026-05-06 00:00:00","type_norm":"Bungalow","price_val":8000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"351","type":"Plot","area":"Ganeshpur","size":"30*40","price":"88L","legal":"na cts","direction":"South","additional":null,"landmark":"Near more store","date":"pending","type_norm":"Plot","price_val":8800000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"352","type":"Bunglow","area":"Ganeshpur","size":"20*60","price":"90L","legal":"Na layout","direction":"West","additional":"Duplex bhk 3 years old","landmark":"Near petrol pump","date":"2026-05-11 00:00:00","type_norm":"Bungalow","price_val":9000000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"353","type":"Bunglow","area":"Ganeshpur","size":"30*50","price":"92L","legal":null,"direction":"West","additional":"Construction on booking","landmark":"Near Kranti Nagar","date":"pending","type_norm":"Bungalow","price_val":9200000,"price_unit":"total","area_norm":"Ganeshpur"},{"sn":"354","type":"Bunglow","area":"Ganeshpur","size":"1420sqft","price":null,"legal":null,"direction":null,"additional":null,"landmark":null,"date":null,"type_norm":"Bungalow","price_val":null,"price_unit":null,"area_norm":"Ganeshpur"},{"sn":"355","type":"Plot","area":"Ganeshpur malaxmi nagar","size":"55*60","price":"1.40cr","legal":"Na layout","direction":"East corner 60 feet","additional":"Na layout","landmark":"https://maps.app.goo.gl/B9aCbGxsBKPSFCVV8?g_st=aw","date":null,"type_norm":"Plot","price_val":14000000,"price_unit":"total","area_norm":"Ganeshpur Malaxmi Nagar"},{"sn":"356","type":"Plot","area":"Ganeshpur Vijaynagar","size":"50×90","price":"40lakh/guntha","legal":"Panchayat","direction":"West","additional":null,"landmark":"ganeshpur opposite yash automobile","date":"2026-04-28 00:00:00","type_norm":"Plot","price_val":4000000,"price_unit":"total","area_norm":"Ganeshpur Vijaynagar"},{"sn":"357","type":"Commercial","area":"Ganpat galli","size":"1500 sqft","price":"30L","legal":"Na layout","direction":null,"additional":"Commercial Flatfor sale in ganpat galli 2nd floor 10 years old","landmark":"Near rajkumar garments","date":"2026-04-29 00:00:00","type_norm":"Commercial","price_val":3000000,"price_unit":"total","area_norm":"Ganpat Galli"},{"sn":"358","type":"Plot","area":"Goa calangute","size":"2500 meters","price":"18cr","legal":null,"direction":null,"additional":null,"landmark":"near treebo gulmohar restro bar","date":"2026-03-01 00:00:00","type_norm":"Plot","price_val":180000000,"price_unit":"total","area_norm":"Goa Calangute"},{"sn":"359","type":"Commercial","area":"Goaves","size":"40*50","price":"1.8cr","legal":null,"direction":null,"additional":null,"landmark":"On mahatmafule road","date":"2026-12-25 00:00:00","type_norm":"Commercial","price_val":18000000,"price_unit":"total","area_norm":"Goaves"},{"sn":"360","type":"Block Commercial","area":"Goaves","size":"505 sqft","price":"40L","legal":null,"direction":"North","additional":null,"landmark":"Balaji arcade","date":"pending","type_norm":"Commercial","price_val":4000000,"price_unit":"total","area_norm":"Goaves"},{"sn":"361","type":"Flat","area":"goaves","size":"1000sqft","price":"45L","legal":null,"direction":null,"additional":"fully furnished with 2 ac invertor kitchen trolley lift parking 17 years old","landmark":"on mahatmafule roadd","date":"2026-05-10 00:00:00","type_norm":"Flat","price_val":4500000,"price_unit":"total","area_norm":"Goaves"},{"sn":"362","type":"Plot","area":"Godse Nagar","size":"35*60","price":"95L","legal":"Na cts","direction":null,"additional":null,"landmark":"near by lotus county","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":9500000,"price_unit":"total","area_norm":"Godse Nagar"},{"sn":"363","type":"Plot","area":"Godsewadi","size":"34*40","price":"44 L","legal":"B khata subregister","direction":"south","additional":null,"landmark":"Ganesh temple","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":4400000,"price_unit":"total","area_norm":"Godsewadi"},{"sn":"364","type":"Plot","area":"Godsewadi","size":"30*60","price":"5000 per sqft","legal":"nA CTS","direction":"SOUTH","additional":null,"landmark":"near mandoli road NITYANAND COLONY","date":"2026-04-06 00:00:00","type_norm":"Plot","price_val":5000,"price_unit":"per_sqft","area_norm":"Godsewadi"},{"sn":"365","type":"Bunglow","area":"Gokul nagar","size":"40*40","price":"1.35cr","legal":"Na cts","direction":"North","additional":"Duplex 2floor 1bhk+4bhk","landmark":"Near by 13th cross","date":"2026-04-18 00:00:00","type_norm":"Bungalow","price_val":13500000,"price_unit":"total","area_norm":"Gokul Nagar"},{"sn":"366","type":"Bunglow","area":"Gokul nagar","size":"30*40","price":"1cr","legal":"Na cts","direction":"South","additional":"Duplex 2floor 1bhk+3bhk","landmark":"near by 19th cross","date":"2026-04-18 00:00:00","type_norm":"Bungalow","price_val":10000000,"price_unit":"total","area_norm":"Gokul Nagar"},{"sn":"367","type":"Bunglow","area":"Gokul Nagar Mutaga","size":"40*40","price":"1.25ccr","legal":"NA CTS","direction":"East","additional":"3 Bedroom Hall kitchen bathroom","landmark":"Durga Mangal karyalay Mutaga","date":"2026-05-07 00:00:00","type_norm":"Bungalow","price_val":1.25,"price_unit":"total","area_norm":"Gokul Nagar Mutaga"},{"sn":"368","type":"Bunglow","area":"Gokul nagar Mutaga","size":"40*30","price":"95L","legal":"na kjp","direction":null,"additional":"2 floor 4bhk+4bhk","landmark":null,"date":"2026-05-07 00:00:00","type_norm":"Bungalow","price_val":9500000,"price_unit":"total","area_norm":"Gokul Nagar Mutaga"},{"sn":"369","type":"Commercial","area":"Gondhali Galli","size":"60*135","price":"7 Cr","legal":null,"direction":"West","additional":null,"landmark":null,"date":"2026-12-25 00:00:00","type_norm":"Commercial","price_val":70000000,"price_unit":"total","area_norm":"Gondhali Galli"},{"sn":"370","type":"Bunglow","area":"goodshed road","size":"50*60","price":"2.50cr","legal":"Na cts","direction":"east","additional":"4bhk 10 year old","landmark":"godse colony","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":25000000,"price_unit":"total","area_norm":"Goodshed Road"},{"sn":"371","type":"Plot","area":"Guruprasad colony","size":"30*40","price":"60 lakhs","legal":"NA Layout CTS","direction":"East","additional":null,"landmark":"Near Amrut vidhyalay","date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Guruprasad Colony"},{"sn":"372","type":"Bunglow","area":"Guruprasad nagar","size":"35*45","price":"1.20cr","legal":"na layout cts","direction":"East","additional":"duplex 3bhk","landmark":"in kaveri Colony 4 years old","date":"2026-05-09 00:00:00","type_norm":"Bungalow","price_val":12000000,"price_unit":"total","area_norm":"Guruprasad Nagar"},{"sn":"373","type":"bunglow","area":"guruprasad nagar","size":"4 gunta","price":"1.40cr","legal":"b. khata subregister","direction":"east","additional":"2 house 15 ears old 3bhk duplex and 2bhk trainslge rshape plot","landmark":null,"date":"2026-05-06 00:00:00","type_norm":"Bungalow","price_val":14000000,"price_unit":"total","area_norm":"Guruprasad Nagar"},{"sn":"374","type":"Bunglow","area":"Guruprasad nagar","size":"30*50","price":"1.50cr","legal":"Na cts kjp","direction":"West","additional":"Duplex 3bhk under construction","landmark":"2km from tilakwadi","date":"2026-04-25 00:00:00","type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"Guruprasad Nagar"},{"sn":"375","type":"plot with construction","area":"guruprasad nagar","size":"30*40","price":"1cr","legal":"na panchayat","direction":"east","additional":"duplex 3bhk","landmark":"near hanuman temple","date":"2026-04-14 00:00:00","type_norm":"Plot","price_val":10000000,"price_unit":"total","area_norm":"Guruprasad Nagar"},{"sn":"376","type":"Plot","area":"Guruprasad Nagar","size":"30*45","price":"23L","legal":"Bond","direction":"North","additional":null,"landmark":"In Watve estate","date":"2026-04-25 00:00:00","type_norm":"Plot","price_val":2300000,"price_unit":"total","area_norm":"Guruprasad Nagar"},{"sn":"377","type":"Plot","area":"Guruprasad Nagar","size":"40*65","price":"3600₹ per sqft","legal":"Na layout","direction":"West","additional":"Gutter, electricity paver road gates community","landmark":"In Watve colony","date":"2026-04-10 00:00:00","type_norm":"Plot","price_val":3600,"price_unit":"per_sqft","area_norm":"Guruprasad Nagar"},{"sn":"378","type":"Plot","area":"Guruprasad nagar","size":"40*60","price":"65L","legal":"Na panchayat","direction":"East corner","additional":null,"landmark":"near hangout","date":"2026-03-17 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Guruprasad Nagar"},{"sn":"379","type":"Bunglow","area":"Guruprasad nagar","size":"30*30","price":"80L","legal":"Na CTS buda","direction":"West","additional":"4 floor ground floor car parking, first floor 1bhl, second floor 2 Bedrooms and third floor one bedroom and a swimming pool","landmark":null,"date":"pending","type_norm":"Bungalow","price_val":8000000,"price_unit":"total","area_norm":"Guruprasad Nagar"},{"sn":"380","type":"Plot","area":"Guruprasad nagar","size":"30*50","price":"90L","legal":"na cts","direction":"west","additional":null,"landmark":"near manoprabha karyalaya","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":9000000,"price_unit":"total","area_norm":"Guruprasad Nagar"},{"sn":"381","type":"Plot","area":"Guruprasad nagar","size":"42*42","price":"90L","legal":"Na cts kjo","direction":"North Garden facing","additional":null,"landmark":"Near temple","date":"pending","type_norm":"Plot","price_val":9000000,"price_unit":"total","area_norm":"Guruprasad Nagar"},{"sn":"382","type":"Commercial","area":"Halga","size":"20 gunta","price":"10L per gunta","legal":"agricultural","direction":"2cr","additional":"east facing service road touch","landmark":"vidhan souda opp","date":null,"type_norm":"Commercial","price_val":1000000,"price_unit":"per_gunta","area_norm":"Halga"},{"sn":"383","type":"Plot","area":"Halga","size":"30*40","price":"15L","legal":"Na layout kjp","direction":"East","additional":null,"landmark":"Suvarna souda","date":"2026-05-07 00:00:00","type_norm":"Plot","price_val":1500000,"price_unit":"total","area_norm":"Halga"},{"sn":"384","type":"Plot","area":"Halga","size":"6 gunta","price":"60 lumsum","legal":"Computer utara","direction":null,"additional":null,"landmark":null,"date":null,"type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Halga"},{"sn":"385","type":"Plotable","area":"Halga","size":"6 acre","price":"8.5L gunta","legal":null,"direction":null,"additional":null,"landmark":"400 meters from highway","date":"pending","type_norm":"Plotable Land","price_val":850000,"price_unit":"total","area_norm":"Halga"},{"sn":"386","type":"Commercial","area":"Halga","size":"34 Gunta","price":null,"legal":null,"direction":null,"additional":"nh4 touch, with commercial na","landmark":"near ashok leyland showroom","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Halga"},{"sn":"387","type":"Flat","area":"Hanuman hagar","size":"1300sqft","price":"4.5 cr.","legal":null,"direction":"North","additional":"5 floor bldg, 1300 per sqft, 10 flats available","landmark":"Sankalp layout","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":45000000,"price_unit":"total","area_norm":"Hanuman Hagar"},{"sn":"388","type":"Flat","area":"Hanuman hagar","size":"1410 sqft","price":"75 lakhs","legal":null,"direction":"North","additional":"2 BHK, single floor","landmark":"Near Star Local Mart","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":7500000,"price_unit":"total","area_norm":"Hanuman Hagar"},{"sn":"389","type":"Flat","area":"Hanuman nagar","size":"3bhk flats 2080 sqft and Duplex flats of 1850 sqft","price":"₹5300 per sqft","legal":null,"direction":null,"additional":"One floor one flat ₹5300 per sqft","landmark":"Mulridhar colony","date":"29th october","type_norm":"Flat","price_val":5300,"price_unit":"per_sqft","area_norm":"Hanuman Nagar"},{"sn":"390","type":"Bunglow","area":"Hanuman Nagar","size":"30*40","price":"1 cr","legal":null,"direction":"West","additional":"3 BHK duplex, 8 yr's","landmark":"near KLE international School","date":"2026-04-06 00:00:00","type_norm":"Bungalow","price_val":10000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"391","type":"plot","area":"Hanuman nagar","size":"40*50","price":"1.25cr","legal":"Na layout","direction":"west","additional":null,"landmark":null,"date":"2026-05-07 00:00:00","type_norm":"Plot","price_val":12500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"392","type":"Plot","area":"Hanuman nagar","size":"30*40","price":"1.30cr","legal":"Na CTS","direction":"South","additional":null,"landmark":"G+1, ground full parking first floor 3bhk","date":"4th april","type_norm":"Plot","price_val":13000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"393","type":"Plot with construction","area":"Hanuman nagar","size":"30*40","price":"1.35cr","legal":"na cts","direction":"south","additional":null,"landmark":"behind axis bank atm","date":null,"type_norm":"Plot","price_val":13500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"394","type":"plot","area":"hanuman nagar","size":"40*60","price":"1.40cr","legal":"khb plot na cts","direction":"south","additional":null,"landmark":"in sankalp layout","date":"2026-04-27 00:00:00","type_norm":"Plot","price_val":14000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"395","type":"Plot","area":"hanuman nagar","size":"40*50","price":"1.40cr","legal":"na cts","direction":"north","additional":null,"landmark":"in tv centre","date":"2026-05-07 00:00:00","type_norm":"Plot","price_val":14000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"396","type":"Plot","area":"Hanuman Nagar","size":"40*60","price":"1.50 cr.","legal":"na layout cts","direction":"East","additional":null,"landmark":"in pnt colony","date":"2026-03-22 00:00:00","type_norm":"Plot","price_val":15000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"397","type":"plot","area":"hanuman nagar","size":"40*60","price":"1.60cr","legal":"Na cts","direction":"north west","additional":null,"landmark":"near by Hanuman mandir","date":"2026-04-21 00:00:00","type_norm":"Plot","price_val":16000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"398","type":"plot","area":"hanuman nagar","size":"40*60","price":"1.70cr","legal":"na layout cts","direction":"west","additional":null,"landmark":"near hanuman temple","date":"2026-03-29 00:00:00","type_norm":"Plot","price_val":17000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"399","type":"plot","area":"hanuman nagar","size":"40*60","price":"1.70cr","legal":"na cts","direction":"north","additional":null,"landmark":"in murlidhar colony","date":"2026-04-18 00:00:00","type_norm":"Plot","price_val":17000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"400","type":"plot","area":"hanuman nagar","size":"40*66","price":"1.75cr","legal":"na cts","direction":"east","additional":null,"landmark":"near murlidhar colony","date":"2026-05-16 00:00:00","type_norm":"Plot","price_val":17500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"401","type":"PLOT","area":"HANUMAN NAGAR","size":"40*60","price":"1.75CR","legal":"NA CTS","direction":"south","additional":null,"landmark":"near buda complex","date":"1st april","type_norm":"Plot","price_val":17500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"402","type":"plot","area":"hanuman nagar","size":"40*60","price":"1.75cr","legal":"na cts","direction":"NORTH","additional":"15 years old single 3bhk","landmark":"NEAR TV CENTRE","date":"1ST APRIL","type_norm":"Plot","price_val":17500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"403","type":"Plot","area":"Hanuman nagar","size":"40*60","price":"1.7cr","legal":"Na cts","direction":"north","additional":null,"landmark":"near by hanuman temple","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":17000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"404","type":"Bunglow","area":"Hanuman nagar","size":"40*40","price":"1.80cr","legal":null,"direction":null,"additional":"Triplex 10 years old, recently renovated","landmark":null,"date":"2026-03-25 00:00:00","type_norm":"Bungalow","price_val":18000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"405","type":"Bunglow","area":"Hanuman nagar","size":"40*60","price":"1.80cr","legal":"na cts","direction":"east","additional":"20 years old duplex 4bhk","landmark":"in pnt colony","date":"2026-05-07 00:00:00","type_norm":"Bungalow","price_val":18000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"406","type":"Bunglow","area":"Hanuman nagar","size":"30*45","price":"1.80cr","legal":"Na cts","direction":"South","additional":"G+3, first floor 1rk and parking first floor 1bhl second floor 2 Bedrooms and third floor 1rk 8 years old","landmark":"In Sankalp layout","date":"pending","type_norm":"Bungalow","price_val":18000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"407","type":"Plot","area":"Hanuman nagar","size":"40*50","price":"1cr","legal":"na cts buda","direction":"south east","additional":null,"landmark":"behind axis bank mahabaleshwar nagar","date":null,"type_norm":"Plot","price_val":10000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"408","type":"Plot","area":"Hanuman Nagar","size":"18.5 gunta","price":"25 cr,","legal":"Non NA","direction":"East-West","additional":"Two side road","landmark":"Near Firoj seth house","date":"2026-04-22 00:00:00","type_norm":"Plot","price_val":250000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"409","type":"Commercial","area":"Hanuman nagar","size":"40*120","price":"3.10cr","legal":"na cts","direction":"north","additional":null,"landmark":"Kle internal school road, opp kedari industries","date":"2026-05-13 00:00:00","type_norm":"Commercial","price_val":31000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"410","type":"Bunglow","area":"hanuman nagar","size":"50*80","price":"3.8cr","legal":"Na CTS buda","direction":"East","additional":"5bhk Duplex fully furnished","landmark":"Opp Kumarswamy Layout","date":"2026-04-29 00:00:00","type_norm":"Bungalow","price_val":38000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"411","type":"Bunglow","area":"hanuman nagar","size":"40*60","price":"3cr","legal":"na cts","direction":"south","additional":"duplex 4 bhk east door vastu compliant","landmark":"prime location close to double road in murlidhar colony","date":"pending","type_norm":"Bungalow","price_val":30000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"412","type":"Plot","area":"Hanuman nagar","size":"60*90","price":"4.20cr","legal":"na cts","direction":"north","additional":null,"landmark":"near hanuman mandir","date":"2026-02-16 00:00:00","type_norm":"Plot","price_val":42000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"413","type":"plot","area":"hanuman nagar","size":"50*80","price":"4.6cr","legal":"na cts","direction":"east","additional":null,"landmark":"on double hindalga ganapathi road","date":"2026-04-07 00:00:00","type_norm":"Plot","price_val":46000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"414","type":"Flat","area":"Hanuman nagar","size":"1200 sqft","price":"55 lakhs","legal":null,"direction":null,"additional":"2.5 yr' s old","landmark":"near glass house hanuman temple","date":"2026-04-04 00:00:00","type_norm":"Flat","price_val":5500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"415","type":"Flat","area":"hanuman nagar","size":"2120sqft","price":"5500₹ persqft","legal":null,"direction":null,"additional":"one floor one flat","landmark":"in omkar nagar","date":"2026-05-13 00:00:00","type_norm":"Flat","price_val":5500,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"416","type":"Plot","area":"Hanuman nagar","size":"40*30","price":"70L","legal":"na cts","direction":"west","additional":null,"landmark":"tv centre","date":"2026-05-07 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"417","type":"PLOT","area":"hanuman nagar","size":"40*30","price":"75L","legal":"NA CTS BUDA","direction":null,"additional":null,"landmark":"Near tv center","date":"2026-04-15 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"418","type":"Plot","area":"Hanuman nagar","size":"28*80","price":"75L","legal":"na cts","direction":"west","additional":null,"landmark":"near appugol home","date":"2026-04-29 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"419","type":"Plot","area":"Hanuman nagar","size":"20*60","price":"78L","legal":"Na layout","direction":"East","additional":"slightly negoptiable","landmark":"near ncc ground","date":"2026-04-04 00:00:00","type_norm":"Plot","price_val":7800000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"420","type":"PLot","area":"hanuman nagar","size":"30*40","price":"80L","legal":"na cts","direction":"south","additional":null,"landmark":"in mahabaleshwar nagar","date":"2026-04-16 00:00:00","type_norm":"Plot","price_val":8000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"421","type":"plot","area":"hanuman nagar","size":"30*40","price":"80L","legal":"na layout cts","direction":"south","additional":null,"landmark":"in mahabaleshwar nagar","date":"2026-05-12 00:00:00","type_norm":"Plot","price_val":8000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"422","type":"Plot","area":"Hanuman Nagar","size":"55*55","price":"85 lakhs","legal":"Bond","direction":"South","additional":null,"landmark":"Muralidhar colony","date":"2026-04-20 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"423","type":"plot","area":"hanuman nagar","size":"30*45","price":"85L","legal":"na cts","direction":"east","additional":null,"landmark":"near green garden","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"424","type":"Plot","area":"Hanuman nagar","size":"40x60","price":"95L","legal":"Na CTS","direction":"East","additional":null,"landmark":"Near bhakti niwas karyalaya","date":"pending","type_norm":"Plot","price_val":9500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"425","type":"plot","area":"hanuman nagar","size":"60*90","price":null,"legal":null,"direction":"north","additional":null,"landmark":"near hanuman temple","date":"2026-04-06 00:00:00","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Hanuman Nagar"},{"sn":"426","type":"JV","area":"Hanuman nagar","size":"50*80","price":null,"legal":null,"direction":null,"additional":"2 plots 50L refundable, 50L nonrefundable","landmark":"near tv centre","date":null,"type_norm":"Jv","price_val":null,"price_unit":null,"area_norm":"Hanuman Nagar"},{"sn":"427","type":"Plot","area":"Hanuman nagar","size":"13.5 gunta","price":null,"legal":"na cts","direction":null,"additional":"with building permission","landmark":"second stage","date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Hanuman Nagar"},{"sn":"428","type":"Plot","area":"Hanuman nagar","size":"35x85","price":null,"legal":null,"direction":null,"additional":null,"landmark":"near hanuman temple,2nd stage","date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Hanuman Nagar"},{"sn":"429","type":"plot","area":"hanuman nagar","size":"40*53","price":null,"legal":"na cts","direction":"west","additional":null,"landmark":"tv centre near buda complex","date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Hanuman Nagar"},{"sn":"430","type":"Plot","area":"hanuman nagar","size":"44*80","price":null,"legal":null,"direction":"north east corner","additional":null,"landmark":"near double road tv centre","date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Hanuman Nagar"},{"sn":"431","type":"Bunglow","area":"Hanuman Nagar","size":"45*25","price":"1.10cr","legal":"Na layout cts","direction":"West","additional":"ground floor commercial +2bhk+2bhk, 10 years old,","landmark":"near trio cafe","date":"2026-05-07 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"432","type":"Plot","area":"Hanuman Nagar","size":"35*70","price":"1.3cr","legal":"Na CTS","direction":"East","additional":null,"landmark":"near hebbalkar office","date":"pending","type_norm":"Plot","price_val":13000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"433","type":"Plot with construction","area":"Hanuman nagar","size":"30*40","price":"1.4cr","legal":"Na CTS","direction":"west","additional":"Plot with construction","landmark":"Murlidhar colony","date":"pending","type_norm":"Plot","price_val":14000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"434","type":"Plot with construction","area":"Hanuman Nagar","size":"2100sqft","price":"1.4cr 1.75 double","legal":"Na CTS","direction":"North west corner","additional":null,"landmark":"2nd stage near KLE international school","date":"2026-05-07 00:00:00","type_norm":"Plot","price_val":14000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"435","type":"Plot","area":"Hanuman Nagar","size":"2700sqft","price":"1.5cr","legal":"Na CTS","direction":null,"additional":null,"landmark":"Murlidhar colony","date":"pending","type_norm":"Plot","price_val":15000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"436","type":"Plot","area":"Hanuman Nagar","size":"50*160","price":"12cr","legal":"Na cts","direction":"East and west","additional":"2 plots, one facing double roads which is east, and another is facing west total 50*80 one after another 2 plots","landmark":"On double road","date":"pending","type_norm":"Plot","price_val":120000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"437","type":"Plot","area":"Hanuman Nagar","size":"50*80","price":"3.08cr","legal":"Na CTS","direction":"North","additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":30800000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"438","type":"Plot","area":"Hanuman Nagar","size":"50*80","price":"3.25cr","legal":"Na CTS","direction":"North","additional":null,"landmark":"Near katti apartment","date":"2026-04-28 00:00:00","type_norm":"Plot","price_val":32500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"439","type":"Plot","area":"Hanuman Nagar","size":"50*80","price":"3.75cr","legal":"Na CTS kjp buda","direction":"South","additional":"On main 60 feet road","landmark":"Kle international school road","date":"2026-04-20 00:00:00","type_norm":"Plot","price_val":37500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"440","type":"Plot","area":"Hanuman Nagar","size":"40x120","price":"30.00cr","legal":null,"direction":"East","additional":"4800 per sqft","landmark":"military Ganesh temple near double road Ganesh Nagar","date":"pending","type_norm":"Plot","price_val":300000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"441","type":"Plot","area":"Hanuman Nagar","size":"50*80","price":"4.75cr","legal":"Na layout cts","direction":"East","additional":null,"landmark":"Om double road which goes to Hindalga Ganapati temple","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":47500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"442","type":"Flat","area":"Hanuman Nagar","size":null,"price":"4800₹ per sqft","legal":null,"direction":null,"additional":"1150-1250 2bhk, 900sqft 1bhk, 3 flats per floor","landmark":null,"date":"2026-05-07 00:00:00","type_norm":"Flat","price_val":4800,"price_unit":"per_sqft","area_norm":"Hanuman Nagar"},{"sn":"443","type":"Plot","area":"Hanuman Nagar","size":"50*80","price":"4cr","legal":"Na CTS buda","direction":"North","additional":null,"landmark":"On main 60 feet road","date":null,"type_norm":"Plot","price_val":40000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"444","type":"Plot","area":"Hanuman Nagar","size":"1600sqft","price":"50L","legal":"Na with pid number and subregister without cts","direction":"North","additional":null,"landmark":"Near appugol home","date":"2026-04-29 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"445","type":"Flat","area":"Hanuman Nagar","size":"3bhk and 4bhk","price":"6000₹ per sqft","legal":null,"direction":null,"additional":"2150 3bhk, 4200 4bhk, possestion August 2026","landmark":"On main road kle international school","date":"pending","type_norm":"Flat","price_val":6000,"price_unit":"per_sqft","area_norm":"Hanuman Nagar"},{"sn":"446","type":"Flat","area":"Hanuman Nagar","size":"3000sqft 4bhk","price":"7090 per sqft","legal":null,"direction":null,"additional":"Pool, gym, yoga room, Italian marble Kohler fittings possestion in 2027","landmark":"Hanuman Nagar circle","date":"pending","type_norm":"Flat","price_val":7090,"price_unit":"per_sqft","area_norm":"Hanuman Nagar"},{"sn":"447","type":"Plot","area":"Hanuman Nagar","size":"30*45","price":"75L","legal":"Na layout cts","direction":"South","additional":null,"landmark":"Near seven apartment","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"448","type":"Plot","area":"Hanuman Nagar","size":"28*80 (2040sqft)","price":"85L","legal":"Na CTS","direction":"West","additional":null,"landmark":"Murlidhar colony","date":"2026-05-09 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"449","type":"Plot","area":"Hanuman Nagar","size":"50*94","price":"85L per gunta","legal":"Na cts","direction":"North","additional":null,"landmark":"Near anjaneya Swamy temple","date":"2026-03-27 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"per_gunta","area_norm":"Hanuman Nagar"},{"sn":"450","type":"Bunglow","area":"Hanuman Nagar","size":"30*40","price":"95L","legal":"Na CTS","direction":"West","additional":"3bhk","landmark":"18 years old Basemt plus car parking one kitchen room Nd guest bedroom, first floor 2bhk Murlidhar colony","date":"2026-04-16 00:00:00","type_norm":"Bungalow","price_val":9500000,"price_unit":"total","area_norm":"Hanuman Nagar"},{"sn":"451","type":"Plot","area":"Hebbal 3 plots","size":"30*40","price":"12 lakhs per plot","legal":"Na layout","direction":null,"additional":null,"landmark":null,"date":"2026-05-08 00:00:00","type_norm":"Plot","price_val":1200000,"price_unit":"total","area_norm":"Hebbal 3 Plots"},{"sn":"452","type":"Commercial","area":"Hindalga","size":"24*110","price":"1.10cr","legal":null,"direction":"South","additional":null,"landmark":"sulga road","date":"2026-04-29 00:00:00","type_norm":"Commercial","price_val":11000000,"price_unit":"total","area_norm":"Hindalga"},{"sn":"453","type":"Flat","area":"Hindalga","size":"2000 sqft","price":"1.10cr","legal":"3bhk penthouse","direction":null,"additional":"Fully furnished","landmark":"Near Sindhi colony","date":"29th october","type_norm":"Flat","price_val":11000000,"price_unit":"total","area_norm":"Hindalga"},{"sn":"454","type":"Bunglow","area":"Hindalga","size":"30*50","price":"1.30cr","legal":"Na CTS buda","direction":"East","additional":"2bhk 12 years old","landmark":"500 meters from","date":null,"type_norm":"Bungalow","price_val":13000000,"price_unit":"total","area_norm":"Hindalga"},{"sn":"455","type":"plot","area":"hindalga","size":"34*68","price":"1cr","legal":null,"direction":"west","additional":null,"landmark":"maratha colony","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":10000000,"price_unit":"total","area_norm":"Hindalga"},{"sn":"456","type":"Plot","area":"Hindalga","size":"30*40","price":"3000 per sqft","legal":"NA KJP","direction":"All sides","additional":null,"landmark":"Near hindalga jail","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":3000,"price_unit":"per_sqft","area_norm":"Hindalga"},{"sn":"457","type":"Plot","area":"Hindalga","size":"40*50","price":"3000 per sqft","legal":"NA KJP","direction":"All sides","additional":null,"landmark":"Near hindalga jail","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":3000,"price_unit":"per_sqft","area_norm":"Hindalga"},{"sn":"458","type":"plot","area":"Hindalga","size":"30*40","price":"32L","legal":"B khata","direction":"south","additional":null,"landmark":"near by bauxite road somnath hall","date":"2026-05-02 00:00:00","type_norm":"Plot","price_val":3200000,"price_unit":"total","area_norm":"Hindalga"},{"sn":"459","type":"Plot","area":"hindalga","size":"20*55","price":"35L","legal":"na layout","direction":"north","additional":null,"landmark":"manjrekar layout near bauxite road","date":"2026-04-06 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Hindalga"},{"sn":"460","type":"Plot","area":"Hindalga","size":"5 gunta","price":"45 lakh per gunta","legal":null,"direction":null,"additional":null,"landmark":"Near Chilli hotel","date":"2026-04-18 00:00:00","type_norm":"Plot","price_val":4500000,"price_unit":"per_gunta","area_norm":"Hindalga"},{"sn":"461","type":"Plot","area":"Hindalga","size":"40*60","price":"45L","legal":"goutan","direction":"North","additional":null,"landmark":"In Laxmi galli","date":"2026-05-08 00:00:00","type_norm":"Plot","price_val":4500000,"price_unit":"total","area_norm":"Hindalga"},{"sn":"462","type":"plot","area":"hindalga","size":"30*40","price":"48L","legal":"na layout","direction":"west","additional":null,"landmark":"near teachers colony","date":"2026-04-06 00:00:00","type_norm":"Plot","price_val":4800000,"price_unit":"total","area_norm":"Hindalga"},{"sn":"463","type":"Plot","area":"Hindalga","size":"40*50","price":"75 lakhs","legal":"NA Layout CTS","direction":"West","additional":null,"landmark":"Maratha Colony","date":"2026-05-01 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Hindalga"},{"sn":"464","type":"Plot","area":"Hindalga","size":"50/50","price":"90 lakhs","legal":"NA panchayat","direction":null,"additional":null,"landmark":"Near Tarun Bharat","date":"2026-04-24 00:00:00","type_norm":"Plot","price_val":9000000,"price_unit":"total","area_norm":"Hindalga"},{"sn":"465","type":"Plot","area":"Hindalga","size":"34*68","price":"96L","legal":"Na cts","direction":"west","additional":"https://goo.gl/maps/6V3qitNzJLGvxitEA?g_st=aw","landmark":null,"date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":9600000,"price_unit":"total","area_norm":"Hindalga"},{"sn":"466","type":"Plot","area":"Hindalga","size":"34*68","price":"98 lakhs","legal":"NA Layout CTS","direction":"West","additional":null,"landmark":"Maratha Colony","date":"2026-05-01 00:00:00","type_norm":"Plot","price_val":9800000,"price_unit":"total","area_norm":"Hindalga"},{"sn":"467","type":"Flat","area":"Hindalga","size":"1150 sqft","price":"₹3800 per sqft","legal":"2bhk flats","direction":null,"additional":"One floor 4 flats possestion in October 2026","landmark":"In Samarth colony","date":"pending","type_norm":"Flat","price_val":3800,"price_unit":"per_sqft","area_norm":"Hindalga"},{"sn":"468","type":"Plot","area":"Hindalga","size":"30x60","price":"45L","legal":"Na layout","direction":"North","additional":null,"landmark":"Near Hindalga jail","date":"pending","type_norm":"Plot","price_val":4500000,"price_unit":"total","area_norm":"Hindalga"},{"sn":"469","type":"layout","area":"hindalga jail","size":"30*40","price":"40L","legal":"na kjp buda approved","direction":null,"additional":null,"landmark":"near hindalga jail","date":"2026-04-17 00:00:00","type_norm":"Layout","price_val":4000000,"price_unit":"total","area_norm":"Hindalga Jail"},{"sn":"470","type":"Plot","area":"Hindalga Jail","size":"30x55","price":"45L","legal":"Na layout","direction":"East","additional":null,"landmark":"Opp Hindalga jail","date":"pending","type_norm":"Plot","price_val":4500000,"price_unit":"total","area_norm":"Hindalga Jail"},{"sn":"471","type":"Plot","area":"Hindalga Jaynagar","size":"34*68 (2312 sqft)","price":"96 lakhs","legal":"Na CTS","direction":"West","additional":null,"landmark":"https://goo.gl/maps/6V3qitNzJLGvxitEA?g_st=aw","date":"pending","type_norm":"Plot","price_val":9600000,"price_unit":"total","area_norm":"Hindalga Jaynagar"},{"sn":"472","type":"Plot","area":"Hindalga mahalaxmi layout","size":"30x50","price":"35 lakh negotiable","legal":"b khata subregister","direction":"East","additional":null,"landmark":"near gas godown","date":"pending","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Hindalga Mahalaxmi Layout"},{"sn":"473","type":"Plot","area":"Hindalga Manjrekar colony 30*60 48 negotiable North Na layout Panchayat office Ramesh oulkar","size":"30x60","price":"47L","legal":"Na Layout","direction":"North","additional":null,"landmark":"Panchayat office","date":"pending","type_norm":"Plot","price_val":4700000,"price_unit":"total","area_norm":"Hindalga Manjrekar Colony 30*60 48 Negotiable North Na Layout Panchayat Office Ramesh Oulkar"},{"sn":"474","type":"Plot","area":"Hindalga Maratha colony","size":"40*45","price":"4700 per sqft","legal":null,"direction":"south west corner","additional":null,"landmark":"Maratha Colony","date":"2026-05-01 00:00:00","type_norm":"Plot","price_val":4700,"price_unit":"per_sqft","area_norm":"Hindalga Maratha Colony"},{"sn":"475","type":"Plot","area":"Hindalga maratha colony","size":"35*50","price":"75L","legal":"Na cts","direction":"North","additional":null,"landmark":"Near Hindalga Ganesh temple","date":"2026-05-08 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Hindalga Maratha Colony"},{"sn":"476","type":"Plot","area":"Hindalga Saraswati Nagar","size":"33*45","price":"45L","legal":"Na layout","direction":"North","additional":null,"landmark":"2nd cross","date":null,"type_norm":"Plot","price_val":4500000,"price_unit":"total","area_norm":"Hindalga Saraswati Nagar"},{"sn":"477","type":"Plot","area":"Hindalga Vinayak nagar","size":"35x72( 2520)","price":"1.5cr","legal":"Na CTS","direction":"North","additional":null,"landmark":"Near Iyengar bakery","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":15000000,"price_unit":"total","area_norm":"Hindalga Vinayak Nagar"},{"sn":"478","type":"Block commercial","area":"Hindu Nagar","size":"2200sqft","price":null,"legal":null,"direction":null,"additional":"2 shops total 2200 sqft ground floor","landmark":"Behind native hotel","date":"2026-01-29 00:00:00","type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Hindu Nagar"},{"sn":"479","type":"plot","area":"hindwadi","size":"24*90","price":"1.80cr","legal":"na cts","direction":"south","additional":null,"landmark":"near canara bank","date":"2026-05-09 00:00:00","type_norm":"Plot","price_val":18000000,"price_unit":"total","area_norm":"Hindwadi"},{"sn":"480","type":"plot","area":"hindwadi","size":"30*98","price":"2.15cr","legal":"na layout","direction":"south","additional":null,"landmark":"near ganesh marg","date":"2026-05-09 00:00:00","type_norm":"Plot","price_val":21500000,"price_unit":"total","area_norm":"Hindwadi"},{"sn":"481","type":"Plot with construction","area":"Hindwadi","size":"1.5 gunta","price":"2.25cr","legal":"na layout cts","direction":"north","additional":"triplex 3bhk with ground floor entirely for car parking and servant quarters","landmark":"near Jain basti","date":"2026-05-12 00:00:00","type_norm":"Plot","price_val":22500000,"price_unit":"total","area_norm":"Hindwadi"},{"sn":"482","type":"Plot with construction","area":"Hindwadi","size":"2 gunta","price":"2.80r","legal":"na layout cts","direction":"West","additional":"triplex 3bhk with ground floor entirely for car parking and servant quarters","landmark":"near Jain basti","date":"2026-05-12 00:00:00","type_norm":"Plot","price_val":2.8,"price_unit":"total","area_norm":"Hindwadi"},{"sn":"483","type":"commercial","area":"hindwadi","size":"40*50","price":"2cr","legal":"na cts","direction":"south east corner","additional":null,"landmark":"on hindwadi main road subhash garden","date":"2026-05-09 00:00:00","type_norm":"Commercial","price_val":20000000,"price_unit":"total","area_norm":"Hindwadi"},{"sn":"484","type":"Plot","area":"Hindwadi","size":"4700sqft","price":"3.5cr","legal":"Na CTS","direction":"South","additional":null,"landmark":"Bhagat Singh garden","date":"2026-05-09 00:00:00","type_norm":"Plot","price_val":35000000,"price_unit":"total","area_norm":"Hindwadi"},{"sn":"485","type":"Flat","area":"Hindwadi","size":"1680sqft","price":"5000rs per sqft","legal":null,"direction":"west","additional":"3bhk, 2 flats each floor","landmark":null,"date":"2026-05-09 00:00:00","type_norm":"Flat","price_val":5000,"price_unit":"per_sqft","area_norm":"Hindwadi"},{"sn":"486","type":"Flat","area":"Hindwadi","size":"varies","price":"5000rs per sqft","legal":null,"direction":"all","additional":"all","landmark":null,"date":null,"type_norm":"Flat","price_val":5000,"price_unit":"per_sqft","area_norm":"Hindwadi"},{"sn":"487","type":"Flat","area":"Hindwadi","size":null,"price":"5200 for flat and 5500 persqft","legal":null,"direction":null,"additional":"1bhk 604sqft, 2bhk 1000sqft, penthouse 3bhk and 4bhk","landmark":null,"date":null,"type_norm":"Flat","price_val":5200,"price_unit":"total","area_norm":"Hindwadi"},{"sn":"488","type":"bunglow","area":"hindwadi","size":"5 gunta","price":"7.5cr","legal":"na layout cts","direction":"north","additional":"5bhk fully furnished","landmark":"hindwadi","date":"2026-05-11 00:00:00","type_norm":"Bungalow","price_val":75000000,"price_unit":"total","area_norm":"Hindwadi"},{"sn":"489","type":"plot","area":"Hindwadi","size":"60*90","price":"75L per gunta","legal":"Na cts layout","direction":"north","additional":null,"landmark":"Near by garden","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"per_gunta","area_norm":"Hindwadi"},{"sn":"490","type":"plot","area":"Hindwadi","size":"60*100","price":"80L per gunta","legal":"na cts","direction":null,"additional":null,"landmark":"subhash market","date":"2026-04-22 00:00:00","type_norm":"Plot","price_val":8000000,"price_unit":"per_gunta","area_norm":"Hindwadi"},{"sn":"491","type":"Plot","area":"Hindwadi","size":"5.5 gunta","price":null,"legal":null,"direction":null,"additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Hindwadi"},{"sn":"492","type":"Bunglow","area":"Hindwadi","size":"2700 sqft","price":"2.35cr","legal":"Na cts","direction":"North east corner","additional":"Duplex 4bhk 30 years old building","landmark":"near matoshree printers","date":"2026-05-09 00:00:00","type_norm":"Bungalow","price_val":23500000,"price_unit":"total","area_norm":"Hindwadi"},{"sn":"493","type":"Industrial","area":"Honga","size":"40 Gunta","price":"8L per gunta","legal":"Kiadb","direction":null,"additional":null,"landmark":"Honga industrial","date":"2026-04-23 00:00:00","type_norm":"Industrial","price_val":800000,"price_unit":"per_gunta","area_norm":"Honga"},{"sn":"494","type":"Commercial","area":"Honga","size":"33 gunta","price":null,"legal":null,"direction":null,"additional":"service road touch","landmark":"honga bennali highway","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Honga"},{"sn":"495","type":"Industrial","area":"Honga","size":"1 acre","price":null,"legal":"industrial na","direction":null,"additional":"5000sqft","landmark":"in kakti","date":null,"type_norm":"Industrial","price_val":null,"price_unit":null,"area_norm":"Honga"},{"sn":"496","type":"Industrial","area":"Honga","size":"20 gunta","price":null,"legal":"industrial na","direction":null,"additional":null,"landmark":"kakti","date":null,"type_norm":"Industrial","price_val":null,"price_unit":null,"area_norm":"Honga"},{"sn":"497","type":"Bunglow","area":"Honnihal","size":"30*40","price":"52L","legal":"Na layout","direction":"North","additional":"With borewell, cc road, 24/7 water connection","landmark":"300 meters from Honnihal bus stand, near pant balekundri","date":"pending","type_norm":"Bungalow","price_val":5200000,"price_unit":"total","area_norm":"Honnihal"},{"sn":"498","type":"Plot","area":"Hulbatte colony","size":"(30,9x80) 2.69Gunta","price":"65L per gunta","legal":"Na layout cts","direction":"South east","additional":null,"landmark":"Near rose beauty parlou","date":"pending","type_norm":"Plot","price_val":6500000,"price_unit":"per_gunta","area_norm":"Hulbatte Colony"},{"sn":"499","type":"Plot","area":"Hunchanatti","size":"10*50","price":"10L","legal":"Bond","direction":null,"additional":null,"landmark":"near by kranti nagar","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":1000000,"price_unit":"total","area_norm":"Hunchanatti"},{"sn":"500","type":"Plot","area":"hunchanatti","size":"30*50","price":"28L","legal":"bond","direction":null,"additional":null,"landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":2800000,"price_unit":"total","area_norm":"Hunchanatti"},{"sn":"501","type":"commercial","area":"Hunchanatti","size":"1600sqft","price":"55L","legal":"na panchayat","direction":"east","additional":null,"landmark":"near Jain college","date":"2026-05-12 00:00:00","type_norm":"Commercial","price_val":5500000,"price_unit":"total","area_norm":"Hunchanatti"},{"sn":"502","type":"Plot","area":"Hunchanatti","size":"25*40","price":"6.5L","legal":"bond","direction":"north","additional":null,"landmark":"Near Jain college","date":"pending","type_norm":"Plot","price_val":650000,"price_unit":"total","area_norm":"Hunchanatti"},{"sn":"503","type":"Plot","area":"Hunchannati","size":"28*66","price":"35L","legal":"bond","direction":null,"additional":null,"landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Hunchannati"},{"sn":"504","type":"Commercial","area":"hunchantti","size":"55 gunta","price":"13L per gunta","legal":null,"direction":"North east","additional":"Service road touch","landmark":"Near jain school","date":"2026-04-30 00:00:00","type_norm":"Commercial","price_val":1300000,"price_unit":"per_gunta","area_norm":"Hunchantti"},{"sn":"505","type":"commercial plot","area":"hunchantti","size":"30L","price":"25L per gunta","legal":"na layout","direction":"west","additional":null,"landmark":"near by church","date":"2026-05-12 00:00:00","type_norm":"Plot","price_val":2500000,"price_unit":"per_gunta","area_norm":"Hunchantti"},{"sn":"506","type":"commercial plot","area":"hunchantti","size":"40*80 and 40*40","price":"25L per gunta","legal":"na layout","direction":"west","additional":null,"landmark":"near by church","date":"2026-05-12 00:00:00","type_norm":"Plot","price_val":2500000,"price_unit":"per_gunta","area_norm":"Hunchantti"},{"sn":"507","type":"Plot","area":"Hunchenhatti","size":"25*40","price":"10 lakhs","legal":null,"direction":null,"additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":1000000,"price_unit":"total","area_norm":"Hunchenhatti"},{"sn":"508","type":"Bunglow","area":"Indal nagar","size":"30*40","price":"65L","legal":"Na kjp","direction":"North","additional":"2bhk+2bhk+2 rooms 10 years rental income 15k","landmark":"KSRTC colony","date":"pending","type_norm":"Bungalow","price_val":6500000,"price_unit":"total","area_norm":"Indal Nagar"},{"sn":"509","type":"plot","area":"Jadhav nagar","size":"5,200sqft","price":"3.40cr","legal":"na cts","direction":null,"additional":null,"landmark":null,"date":"2026-05-08 00:00:00","type_norm":"Plot","price_val":34000000,"price_unit":"total","area_norm":"Jadhav Nagar"},{"sn":"510","type":"plot","area":"Jadhav nagar","size":"5,200sqft","price":"3.40cr","legal":"na cts","direction":"north","additional":null,"landmark":"near by NCC ground","date":"2026-05-08 00:00:00","type_norm":"Plot","price_val":34000000,"price_unit":"total","area_norm":"Jadhav Nagar"},{"sn":"511","type":"Flat","area":"Jadhav nagar","size":"2bhk","price":"4000 per sqft","legal":null,"direction":null,"additional":"4 flat per floor ,1200 sqft (2 flat available 3 rd, 4 th & 5 th floor)","landmark":"Sadashiv nagar main road end","date":"2026-04-10 00:00:00","type_norm":"Flat","price_val":4000,"price_unit":"per_sqft","area_norm":"Jadhav Nagar"},{"sn":"512","type":"Flat","area":"Jadhav Nagar","size":"1200sqft","price":"4000per sqft negotiable","legal":null,"direction":null,"additional":"2 BHK lavish bedroom with master bedroom one guest room kitchen dining utility spaces two balcony lift backup power backup solar car parking cctv cameras","landmark":"Akshay flour mill","date":"pending","type_norm":"Flat","price_val":4000,"price_unit":"per_sqft","area_norm":"Jadhav Nagar"},{"sn":"513","type":"Flat","area":"Jadhav Nagar","size":"3bhk","price":"5500 per sqft","legal":null,"direction":"east and west facing available","additional":"2 flat per floor, 3bhk 1942 sqft,","landmark":"near ncc ground","date":"pending","type_norm":"Flat","price_val":5500,"price_unit":"per_sqft","area_norm":"Jadhav Nagar"},{"sn":"514","type":"plot","area":"jadhav nagar","size":"30*50","price":"70L","legal":"na cts","direction":"south","additional":null,"landmark":"ner 7 inn","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Jadhav Nagar"},{"sn":"515","type":"Plot","area":"Jadhav nagar","size":"60*150","price":"70L per gunta","legal":"na layout cts","direction":null,"additional":null,"landmark":"behind 7 seven apartment","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"per_gunta","area_norm":"Jadhav Nagar"},{"sn":"516","type":"Plot","area":"Jadhav Nagar","size":"23 gunta","price":"13.5cr","legal":"Na layout cts","direction":null,"additional":null,"landmark":"Behind sait house","date":"2026-04-29 00:00:00","type_norm":"Plot","price_val":135000000,"price_unit":"total","area_norm":"Jadhav Nagar"},{"sn":"517","type":"Flat","area":"Jadhav Nagar","size":"2bhk and penthouse 3bhk","price":"4800 per sqft","legal":"All floor avialablr","direction":null,"additional":"974 and 994 sqft, 1265 sqft Duplex penthouse, 2 flats per floor","landmark":"Near swimming pool","date":null,"type_norm":"Flat","price_val":4800,"price_unit":"per_sqft","area_norm":"Jadhav Nagar"},{"sn":"518","type":"Plot","area":"Jaitanmal","size":"30*40","price":"32L","legal":"na panchayat","direction":"east","additional":null,"landmark":"near sankalp bhoomi","date":"2026-05-09 00:00:00","type_norm":"Plot","price_val":3200000,"price_unit":"total","area_norm":"Jaitanmal"},{"sn":"519","type":"Plotable","area":"Jaitanmal","size":"3 acre","price":"8L per gunta","legal":null,"direction":null,"additional":null,"landmark":"Near Sankalp bhoomi","date":"2026-05-09 00:00:00","type_norm":"Plotable Land","price_val":800000,"price_unit":"per_gunta","area_norm":"Jaitanmal"},{"sn":"520","type":"Commercial","area":"Jamboti Road","size":"52 gunta","price":null,"legal":null,"direction":null,"additional":"with commercial na","landmark":"near hotel regenta","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Jamboti Road"},{"sn":"521","type":"Bunglow","area":"jay nagar","size":"30*40","price":"60L","legal":"na cts","direction":"east","additional":"1bhk+1bhk ground floor only 2 blocks","landmark":"near hindalga temple","date":"2026-03-12 00:00:00","type_norm":"Bungalow","price_val":6000000,"price_unit":"total","area_norm":"Jay Nagar"},{"sn":"522","type":"Plot","area":"june Belgaum","size":"13.7*37","price":"30 lakhs","legal":"NA CTS","direction":"West","additional":null,"landmark":"nearby margai galli","date":"2026-05-12 00:00:00","type_norm":"Plot","price_val":3000000,"price_unit":"total","area_norm":"June Belgaum"},{"sn":"523","type":"Commercial","area":"June Belgav","size":"23*100","price":"80 lakh","legal":"Bond","direction":null,"additional":null,"landmark":null,"date":null,"type_norm":"Commercial","price_val":8000000,"price_unit":"total","area_norm":"June Belgav"},{"sn":"524","type":"Bunglow","area":"Junne belgav","size":"13.6*37","price":"30L","legal":"Na cts","direction":"West","additional":"Ground hall and kitchen, first floor hall and kitchen second floor one master bedroom with gallery","landmark":"Margai galli","date":null,"type_norm":"Bungalow","price_val":3000000,"price_unit":"total","area_norm":"Junne Belgav"},{"sn":"525","type":"Layout","area":"Jyoti Nagar","size":"All sizes available","price":"3200₹ per sqft","legal":null,"direction":"West and east,","additional":null,"landmark":"Behind apmc","date":"5th march","type_norm":"Layout","price_val":3200,"price_unit":"per_sqft","area_norm":"Jyoti Nagar"},{"sn":"526","type":"Bunglow","area":"Kadoli","size":"741sqft","price":"32L","legal":null,"direction":null,"additional":"3bhk 2223 sqft builtup 10 years old","landmark":"devigi","date":"pending","type_norm":"Bungalow","price_val":3200000,"price_unit":"total","area_norm":"Kadoli"},{"sn":"527","type":"plot","area":"kakati","size":"25*68","price":"65L","legal":"Na cts","direction":"north south corner","additional":null,"landmark":"near by ambedkar galli","date":"2026-05-15 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Kakati"},{"sn":"528","type":"Commercial","area":"Kakati","size":"26*169","price":"75L","legal":"Na cts","direction":null,"additional":null,"landmark":"near by NH4 highway touch property","date":"2026-05-03 00:00:00","type_norm":"Commercial","price_val":7500000,"price_unit":"total","area_norm":"Kakati"},{"sn":"529","type":"Plot","area":"Kakti","size":"11,000 sqft","price":"1cr","legal":"Agricultural","direction":null,"additional":null,"landmark":"Near quality granites","date":null,"type_norm":"Plot","price_val":10000000,"price_unit":"total","area_norm":"Kakti"},{"sn":"530","type":"Plot","area":"kakti","size":"30*50","price":"25L","legal":"b khata subregister","direction":"west","additional":null,"landmark":"laxmi nagar first cross","date":"2026-04-15 00:00:00","type_norm":"Plot","price_val":2500000,"price_unit":"total","area_norm":"Kakti"},{"sn":"531","type":"Bunglow","area":"Kakti","size":"33*110","price":"2bhk+2bhk 3.30cr","legal":"Na layout panchayat","direction":"South plot east door","additional":"2200sqft CONSTRUCTION IN EACH FLOOR 5 years old","landmark":null,"date":null,"type_norm":"Bungalow","price_val":2,"price_unit":"total","area_norm":"Kakti"},{"sn":"532","type":"Industrial","area":"Kaktii","size":"20 gunta","price":null,"legal":null,"direction":"north west corner","additional":null,"landmark":"beside marriott hotel","date":null,"type_norm":"Industrial","price_val":null,"price_unit":null,"area_norm":"Kaktii"},{"sn":"533","type":"Commercial","area":"Kaktives","size":"1400 sqft","price":"6cr","legal":null,"direction":null,"additional":"3 floor Building, 1 lakh current rent","landmark":null,"date":"2026-03-13 00:00:00","type_norm":"Commercial","price_val":60000000,"price_unit":"total","area_norm":"Kaktives"},{"sn":"534","type":"commercial","area":"Kaktives Road","size":"40*160","price":"70L per gunta","legal":"Na cts","direction":null,"additional":null,"landmark":"Near tahashildar office","date":"2026-05-13 00:00:00","type_norm":"Commercial","price_val":7000000,"price_unit":"per_gunta","area_norm":"Kaktives Road"},{"sn":"535","type":"Plot","area":"Kamat galli","size":"20*40","price":null,"legal":"Na cts","direction":"South","additional":null,"landmark":"Near jyoti medicals","date":"29th october","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Kamat Galli"},{"sn":"536","type":"Bunglow","area":"Kanabargi","size":"30*52","price":"75L","legal":"na kjp","direction":"south","additional":"2bhk single floor 2 years old","landmark":"in sai nagar","date":"2026-04-09 00:00:00","type_norm":"Bungalow","price_val":7500000,"price_unit":"total","area_norm":"Kanabargi"},{"sn":"537","type":"Plotable","area":"kanabargi road","size":"2.5 acre","price":"15L per gunta","legal":null,"direction":null,"additional":"plotable land, only for developers","landmark":null,"date":null,"type_norm":"Plotable Land","price_val":1500000,"price_unit":"per_gunta","area_norm":"Kanabargi Road"},{"sn":"538","type":"Plot","area":"kanabargi road","size":"35*40","price":"43L","legal":"na cts kjp","direction":"west","additional":null,"landmark":"at kanabargi gokak road near navhind society","date":"pending","type_norm":"Plot","price_val":4300000,"price_unit":"total","area_norm":"Kanabargi Road"},{"sn":"539","type":"bunglow","area":"kanbargi","size":"40*47","price":"1.85cr","legal":"Na cts layout","direction":"north","additional":"3floor GF 2shop+2bhk duplex +1bhk 1.5 years old","landmark":"Near by sia nagar","date":"2026-04-25 00:00:00","type_norm":"Bungalow","price_val":18500000,"price_unit":"total","area_norm":"Kanbargi"},{"sn":"540","type":"Bunglow","area":"Kanbargi","size":"40*47","price":"1.85cr","legal":"Na layout kjp cts","direction":"North","additional":"Borewell, Ground floor commercial and 2bhk, first floor 1bhk, second floor hall passage and bedroom. And 1bhk and 1bhk for first and second floor. 2 years.","landmark":"Sai nagar","date":"1st april","type_norm":"Bungalow","price_val":18500000,"price_unit":"total","area_norm":"Kanbargi"},{"sn":"541","type":"Plot","area":"Kanbargi","size":"30*40","price":"35L","legal":"na layout kjp","direction":null,"additional":"https://goo.gl/maps/uoPnaBt4jN1NMpyv6","landmark":"near power transmission","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Kanbargi"},{"sn":"542","type":"Commercial","area":"Kanbargi","size":"11.5 guntas","price":"55L per gunta negotiable","legal":null,"direction":null,"additional":"100 Feet width","landmark":"Opp Kanbargi lake near petrol pump","date":null,"type_norm":"Commercial","price_val":5500000,"price_unit":"per_gunta","area_norm":"Kanbargi"},{"sn":"543","type":"Bunglow","area":"Kanbargi","size":"30*53","price":"70L","legal":"na kjp","direction":null,"additional":"2 years old","landmark":"In sai nagar","date":null,"type_norm":"Bungalow","price_val":7000000,"price_unit":"total","area_norm":"Kanbargi"},{"sn":"544","type":"Plot","area":"Kanbargi","size":"40*60","price":"85 lakhs","legal":"NA Layout","direction":"South","additional":null,"landmark":"KHB Quaters","date":"2026-04-12 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Kanbargi"},{"sn":"545","type":"Plot with construction","area":"Kanbargi","size":"30*40","price":"on discussion","legal":"na layout kjp cts","direction":"east and west available","additional":null,"landmark":"in khb colony","date":"2026-04-12 00:00:00","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Kanbargi"},{"sn":"546","type":"Plot","area":"Kanbargi","size":"2acre 30L","price":"20cr expecting not quoted anything","legal":"Na land","direction":null,"additional":null,"landmark":"Near lake 1km","date":"pending","type_norm":"Plot","price_val":200000000,"price_unit":"total","area_norm":"Kanbargi"},{"sn":"547","type":"Bunglow","area":"Kanbargi","size":"20*30","price":"35L","legal":"Computer utara","direction":null,"additional":"depo plus shop first floor 1bhk","landmark":"In Kalkhamb village","date":"2026-05-13 00:00:00","type_norm":"Bungalow","price_val":3500000,"price_unit":"total","area_norm":"Kanbargi"},{"sn":"548","type":"Plot","area":"Kanbargi main road","size":"5200 sqft","price":"3.7cr","legal":"Na cts","direction":"South east","additional":"Frontage 120 feet","landmark":"Before surbhi hotel","date":null,"type_norm":"Plot","price_val":37000000,"price_unit":"total","area_norm":"Kanbargi Main Road"},{"sn":"549","type":"Plot","area":"Kanbargi main road","size":"35*55","price":"50 lakhs","legal":"Na layout cts","direction":null,"additional":null,"landmark":"Main road","date":"pending","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Kanbargi Main Road"},{"sn":"550","type":"Plot","area":"Kanbargi road","size":"30*40","price":"24 lakhs each plot","legal":null,"direction":"North-south","additional":"5-6 plots available","landmark":"Revenu Colony, Near Surabhi Hotel","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":2400000,"price_unit":"total","area_norm":"Kanbargi Road"},{"sn":"551","type":"bunglow","area":"kangrali","size":"30*40","price":"1.05cr","legal":"Na cts","direction":"North west","additional":"3bhk Duplex","landmark":"yamnapur","date":"2026-05-08 00:00:00","type_norm":"Bungalow","price_val":10500000,"price_unit":"total","area_norm":"Kangrali"},{"sn":"552","type":"bunglow","area":"kangrali","size":"30*40","price":"1.05cr","legal":"Na cts","direction":"North west","additional":"3bhk Duplex","landmark":"yamnapur","date":"2026-05-08 00:00:00","type_norm":"Bungalow","price_val":10500000,"price_unit":"total","area_norm":"Kangrali"},{"sn":"553","type":"Bunglow","area":"Kangrali","size":"1.5 gunta","price":"60L","legal":"panchayati","direction":null,"additional":"2 floor GF 1bhk+3bhk","landmark":"Jyoti nagar","date":"2026-04-24 00:00:00","type_norm":"Bungalow","price_val":6000000,"price_unit":"total","area_norm":"Kangrali"},{"sn":"554","type":"Bunglow","area":"Kangrali","size":"1250 sqft","price":"80 L","legal":"NA CTS","direction":"North","additional":"2 BHK independent one kitchen two bedroom bathroom with 800 square foot crapet area","landmark":"Rashtriya Military School","date":"2026-04-15 00:00:00","type_norm":"Bungalow","price_val":8000000,"price_unit":"total","area_norm":"Kangrali"},{"sn":"555","type":"Flat","area":"Kangrali","size":"1256 Sqft","price":"45 L","legal":"NA layout","direction":"West","additional":"3 BHK under construction building modern kitchen hall and bedroom full cleaning on common bathroom and master toilet in bedroom charging point e vehicle corporation water and boring water and solar lift backup open parking for bike","landmark":"love Dale Central School","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":4500000,"price_unit":"total","area_norm":"Kangrali"},{"sn":"556","type":"plot","area":"kangrali bk","size":"51*76","price":"55L","legal":"bond","direction":"north","additional":"compounded wall","landmark":"200m from kalmeshwar mandir","date":"2026-04-15 00:00:00","type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Kangrali Bk"},{"sn":"557","type":"Plot","area":"Kangrali jyoti Nagar","size":"22.5*38.5","price":"15L","legal":"B khata subregister","direction":"North","additional":null,"landmark":"Behind apmc market","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":1500000,"price_unit":"total","area_norm":"Kangrali Jyoti Nagar"},{"sn":"558","type":"Plot","area":"Kangrali jyoti Nagar","size":"22*39","price":"15L","legal":"B khata subregister","direction":"West","additional":null,"landmark":"Behind apmc market","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":1500000,"price_unit":"total","area_norm":"Kangrali Jyoti Nagar"},{"sn":"559","type":"Plot","area":"Kangrali jyoti Nagar","size":"23*40","price":"15L","legal":"B khata subregister","direction":"East","additional":null,"landmark":"Behind apmc market","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":1500000,"price_unit":"total","area_norm":"Kangrali Jyoti Nagar"},{"sn":"560","type":"Bunglow","area":"kangrali kh","size":"17.6*80","price":"45L","legal":"computer utara","direction":"north","additional":"15 years old, 3 rooms and 3 rooms space left open","landmark":"near ramnath mangal karyala","date":"2026-04-09 00:00:00","type_norm":"Bungalow","price_val":4500000,"price_unit":"total","area_norm":"Kangrali Kh"},{"sn":"561","type":"Bunglow","area":"Kangrali kh","size":"30*50","price":"65L","legal":"B khata sub register","direction":"East","additional":"4 years, single floor 2bhk","landmark":"Hari mandir","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":6500000,"price_unit":"total","area_norm":"Kangrali Kh"},{"sn":"562","type":"Bunglow","area":"kangrali KH","size":"1250sqft","price":"90L","legal":"NA CTS","direction":"east","additional":null,"landmark":"near apmc market yard","date":"2026-04-26 00:00:00","type_norm":"Bungalow","price_val":9000000,"price_unit":"total","area_norm":"Kangrali Kh"},{"sn":"563","type":"Plot","area":"kapileshar colony","size":"10 gunta","price":"4cr","legal":"na layout","direction":null,"additional":null,"landmark":"near riddhi siddhi mandir","date":null,"type_norm":"Plot","price_val":40000000,"price_unit":"total","area_norm":"Kapileshar Colony"},{"sn":"564","type":"Bunglow","area":"Kapileshwar Colony","size":"30*50","price":"1.20 cr","legal":null,"direction":"East","additional":"G + 1 ,2bhk+office","landmark":"Near BHatakande School","date":"2026-03-23 00:00:00","type_norm":"Bungalow","price_val":12000000,"price_unit":"total","area_norm":"Kapileshwar Colony"},{"sn":"565","type":"Flat","area":"Kapileshwar temple","size":"550sqft","price":"22L","legal":null,"direction":null,"additional":"1st floor 1bhk","landmark":"kapileshwar temple","date":"2026-05-14 00:00:00","type_norm":"Flat","price_val":2200000,"price_unit":"total","area_norm":"Kapileshwar Temple"},{"sn":"566","type":"Commercial","area":"Karnataka Maharashtra border","size":"24 Gunta","price":"5cr","legal":"Na","direction":null,"additional":"Hotel 24","landmark":null,"date":null,"type_norm":"Commercial","price_val":50000000,"price_unit":"total","area_norm":"Karnataka Maharashtra Border"},{"sn":"567","type":"plot","area":"kaveri nagar","size":"30*50","price":"95L","legal":"na cts kjp","direction":"west","additional":null,"landmark":"near manoprabha mangal karyalaya","date":"2026-05-12 00:00:00","type_norm":"Plot","price_val":9500000,"price_unit":"total","area_norm":"Kaveri Nagar"},{"sn":"568","type":"Bunglow","area":"Kaveri nagar","size":"1600sqft","price":"1.20cr","legal":"Na cts","direction":"East","additional":"3bhk Duplex 6 years","landmark":null,"date":"2026-05-11 00:00:00","type_norm":"Bungalow","price_val":12000000,"price_unit":"total","area_norm":"Kaveri Nagar"},{"sn":"569","type":"plot with construction","area":"keshav nagar","size":"30*25","price":"60L","legal":"B khata","direction":"west south corner","additional":"duplex","landmark":"near by 5th cross","date":"2026-05-04 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Keshav Nagar"},{"sn":"570","type":"plot with construction","area":"keshav nagar","size":"30*25","price":"60L","legal":"B khata","direction":"west south corner","additional":"duplex","landmark":"near by 5th cross","date":"2026-05-04 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Keshav Nagar"},{"sn":"571","type":"plot","area":"Keshav Nagar","size":"26*30","price":"50L","legal":"na cts","direction":"west south corner","additional":null,"landmark":"near by 5th cross","date":"2026-05-15 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Keshav Nagar"},{"sn":"572","type":"Plot with construction","area":"Keshav Nagar Vadgaon","size":"20*41","price":"62 Lakhs G+2","legal":"Non na","direction":"West","additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":6200000,"price_unit":"total","area_norm":"Keshav Nagar Vadgaon"},{"sn":"573","type":"Commercial","area":"Khadebazaar","size":"4 gunta .","price":"7cr","legal":"na cts","direction":"North","additional":null,"landmark":"Near Ramraj store","date":null,"type_norm":"Commercial","price_val":70000000,"price_unit":"total","area_norm":"Khadebazaar"},{"sn":"574","type":"Block commercial","area":"Khadebazar","size":"40*50","price":"1.70cr","legal":null,"direction":null,"additional":null,"landmark":"Darbar galli","date":"2026-04-22 00:00:00","type_norm":"Commercial","price_val":17000000,"price_unit":"total","area_norm":"Khadebazar"},{"sn":"575","type":"commercial","area":"Khanapur Raod","size":"50*200","price":"7.5 cr","legal":null,"direction":null,"additional":null,"landmark":null,"date":"2026-12-25 00:00:00","type_norm":"Commercial","price_val":75000000,"price_unit":"total","area_norm":"Khanapur Raod"},{"sn":"576","type":"commercial","area":"khanapur road","size":"21,000sqft","price":"47L per gunta","legal":null,"direction":"east","additional":"145sqft frontage","landmark":"KIA showroom","date":"2026-04-11 00:00:00","type_norm":"Commercial","price_val":4700000,"price_unit":"per_gunta","area_norm":"Khanapur Road"},{"sn":"577","type":"Plot","area":"Khanapur road","size":"10 gunta","price":"75L per gunta","legal":"na cts","direction":"east","additional":null,"landmark":null,"date":null,"type_norm":"Plot","price_val":7500000,"price_unit":"per_gunta","area_norm":"Khanapur Road"},{"sn":"578","type":"Commercial","area":"khanapur road","size":"20 gunta","price":null,"legal":null,"direction":null,"additional":null,"landmark":"near kia showroom","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Khanapur Road"},{"sn":"579","type":"commercial","area":"Khasbag","size":"43*120","price":"2.5 cr","legal":null,"direction":"East","additional":null,"landmark":null,"date":"2026-12-25 00:00:00","type_norm":"Commercial","price_val":25000000,"price_unit":"total","area_norm":"Khasbag"},{"sn":"580","type":"Plot","area":"Khasbag","size":"35*150","price":"48L per gunta","legal":"Na cts","direction":"North.","additional":null,"landmark":"Bazar galli","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":4800000,"price_unit":"per_gunta","area_norm":"Khasbag"},{"sn":"581","type":"Commercial","area":"Khasbag","size":"80*220","price":"50L per gunta","legal":"Na cts","direction":"North","additional":null,"landmark":"Near Dhakoji hospital","date":"2026-04-23 00:00:00","type_norm":"Commercial","price_val":5000000,"price_unit":"per_gunta","area_norm":"Khasbag"},{"sn":"582","type":"Plot","area":"Khasbag","size":"6 gunta","price":"50L per gunta","legal":"Na layout","direction":"north","additional":"Ground floor and first floor big. Halls","landmark":"Upar galli","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"per_gunta","area_norm":"Khasbag"},{"sn":"583","type":"Bunglow","area":"Khasbag","size":"16*48","price":"68L","legal":"Na cts","direction":"South","additional":"Gf 2bhk, FF 1bhk. 12k first floor 7 years old, ground floor 12 years old","landmark":"Vardappa valli","date":"2026-04-06 00:00:00","type_norm":"Bungalow","price_val":6800000,"price_unit":"total","area_norm":"Khasbag"},{"sn":"584","type":"Flat","area":"Khasbhag","size":"1160sqft 1375sqft","price":"4500sqft negotiable","legal":null,"direction":null,"additional":"2 BHK 3 BHK under-construction possession April 2028 kitchen dining master bedroom balcony l semi furnish lift solar double parking CCTV security security","landmark":"Joshi Mahal kasbag","date":"2026-05-15 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"total","area_norm":"Khasbhag"},{"sn":"585","type":"Plotable","area":"Kolhapur","size":"8 acre","price":"9cr","legal":null,"direction":null,"additional":"Teakwood plantation 3556 plants of 15 years old","landmark":"Basarge Khurd In gadinglaj","date":null,"type_norm":"Plotable Land","price_val":90000000,"price_unit":"total","area_norm":"Kolhapur"},{"sn":"586","type":"Commercial","area":"kotwal galli","size":"60*40","price":"1.50r","legal":"na cts","direction":null,"additional":"4 shop","landmark":null,"date":"2026-04-29 00:00:00","type_norm":"Commercial","price_val":1.5,"price_unit":"total","area_norm":"Kotwal Galli"},{"sn":"587","type":"Plot","area":"Kudachi","size":"50*80","price":"1.15 cr.","legal":null,"direction":"West","additional":"Goverment alloted plot","landmark":"KLE Hospital back side ,Basavan kudachi","date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":11500000,"price_unit":"total","area_norm":"Kudachi"},{"sn":"588","type":"Flat","area":"Kudachi","size":"40*60","price":"50 lakhs","legal":null,"direction":null,"additional":"2 flats","landmark":"near bharatesh school","date":"2026-12-03 00:00:00","type_norm":"Flat","price_val":5000000,"price_unit":"total","area_norm":"Kudachi"},{"sn":"589","type":"Plot","area":"Kudachi","size":"40*60","price":"60 lakhs","legal":null,"direction":"South","additional":"Goverment alloted plot","landmark":"KLE Hospital back side ,Basavan kudachi","date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Kudachi"},{"sn":"590","type":"Plot","area":"Kudachi","size":"40*60","price":"65 lakhs","legal":null,"direction":"East","additional":"Goverment alloted plot","landmark":"KLE Hospital back side ,Basavan kudachi","date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Kudachi"},{"sn":"591","type":"Plot","area":"Kudachi","size":"40*60","price":"70 lakhs","legal":null,"direction":"East","additional":"Goverment alloted plot","landmark":"KLE Hospital back side ,Basavan kudachi","date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Kudachi"},{"sn":"592","type":"Plot","area":"Kudachi","size":"2700sqft","price":"75 lakhs","legal":null,"direction":"West","additional":"2700 sqft , Goverment alloted plaot","landmark":"KLE Hospital back side ,Basavan kudachi","date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Kudachi"},{"sn":"593","type":"plot","area":"Kudcchi","size":"30*50","price":"50L","legal":"na layout cts","direction":"north","additional":null,"landmark":"in potdar layout","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Kudcchi"},{"sn":"594","type":"Plot","area":"Kumarswami","size":"40*60","price":"1.40 cr.","legal":"NA Buda Layout","direction":"west","additional":"lease coum sale","landmark":null,"date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":14000000,"price_unit":"total","area_norm":"Kumarswami"},{"sn":"595","type":"Plot","area":"kumarswamy","size":"50*80","price":null,"legal":"na cts buda","direction":"west","additional":null,"landmark":null,"date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Kumarswamy"},{"sn":"596","type":"Plot","area":"Kumarswamy","size":"50*80","price":"2.65cr","legal":"Na layout cts buda","direction":"West","additional":null,"landmark":null,"date":null,"type_norm":"Plot","price_val":26500000,"price_unit":"total","area_norm":"Kumarswamy"},{"sn":"597","type":"Plot","area":"Kumarswamy layout","size":"40*60","price":"1.50cr","legal":"Na cts buda","direction":"West","additional":null,"landmark":null,"date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":15000000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"598","type":"bunglow","area":"kumarswamy layout","size":"30*40","price":"1.5cr","legal":"na cts buda","direction":"west","additional":"duplex 3bhk 7 years old furnished","landmark":null,"date":"2026-05-06 00:00:00","type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"599","type":"plot","area":"kumarswamy layout","size":"40*60","price":"1.65cr","legal":"na cts buda","direction":"east","additional":null,"landmark":null,"date":"2026-04-06 00:00:00","type_norm":"Plot","price_val":16500000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"600","type":"Bunglow","area":"kumarswamy layout","size":"40*60","price":"2.65cr","legal":"ma cts buda","direction":"east","additional":"g+2 parkibng each floor 2 flats of 2bhk total 4 flats","landmark":null,"date":"2026-03-21 00:00:00","type_norm":"Bungalow","price_val":26500000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"601","type":"plot","area":"kumarswamy layout","size":"20*40","price":"25L","legal":"bond","direction":"north and south available","additional":null,"landmark":"near mall","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":2500000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"602","type":"plot","area":"kumarswamy layout","size":"50*80","price":"3.10cr","legal":"na cts","direction":"east","additional":null,"landmark":"near shivaly","date":"2026-04-22 00:00:00","type_norm":"Plot","price_val":31000000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"603","type":"Bunglow","area":"Kumarswamy layout","size":"50x80","price":"3.35cr","legal":"na cts buda","direction":"west","additional":"duplex 4 bhk 15 years old","landmark":null,"date":"24 Aapril","type_norm":"Bungalow","price_val":33500000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"604","type":"Bunglow","area":"kumarswamy layout","size":"50*80","price":"3.5cr","legal":"na cts","direction":null,"additional":null,"landmark":null,"date":"2nd april","type_norm":"Bungalow","price_val":35000000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"605","type":"Bunglow","area":"kumarswamy layout","size":"50*80","price":"3.80cr","legal":"na cts buda","direction":"east","additional":"1800sqft 2bhk home","landmark":null,"date":"2026-05-12 00:00:00","type_norm":"Bungalow","price_val":38000000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"606","type":"Bunglow","area":"Kumarswamy layout","size":"40*60","price":"3.8cr","legal":"Na CTS buda","direction":"East","additional":"5 years ground floor parking, first two floor separate flats of 3bhk of 1800 sqft each, 3rd and 4th floor is a Duplex fully furnished flat","landmark":null,"date":"2026-04-10 00:00:00","type_norm":"Bungalow","price_val":38000000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"607","type":"plot","area":"Kumarswamy layout","size":"50*80","price":"3cr","legal":"na cts buda","direction":"west","additional":null,"landmark":null,"date":"2026-03-28 00:00:00","type_norm":"Plot","price_val":30000000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"608","type":"Plot","area":"Kumarswamy layout","size":"50*80","price":"3cr","legal":"Na cts buda","direction":"West","additional":"On 40 feet road","landmark":null,"date":"2026-03-29 00:00:00","type_norm":"Plot","price_val":30000000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"609","type":"Plot","area":"Kumarswamy layout","size":"10 gunta","price":null,"legal":"Na layout private","direction":"North","additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Kumarswamy Layout"},{"sn":"610","type":"Bunglow","area":"Kumarswamy Layout","size":"40*60","price":"3.2cr","legal":"Na CTS buda","direction":"West","additional":"Duplex fully furnished ultra luxury, equipped with everything 5 years old","landmark":null,"date":"pending","type_norm":"Bungalow","price_val":32000000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"611","type":"Bunglow","area":"Kumarswamy Layout","size":"50*80","price":"3.5cr","legal":null,"direction":"West","additional":"3000 sqft builtup 15 years old 4bhk","landmark":null,"date":"2026-05-03 00:00:00","type_norm":"Bungalow","price_val":35000000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"612","type":"Bunglow","area":"Kumarswamy Layout","size":"50*80","price":"5cr","legal":"Na CTS kjp","direction":"East","additional":"5 years old fully furnished Duplex Bunglow","landmark":null,"date":"2026-05-14 00:00:00","type_norm":"Bungalow","price_val":50000000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"613","type":"Plot","area":"Kumarswamy Layout","size":"30*40","price":"65L","legal":"Na CTS buda","direction":"East","additional":"Open plot non negotiable","landmark":"Right side from shivalay","date":"pending","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Kumarswamy Layout"},{"sn":"614","type":"plot","area":"kumarswamy out","size":"40*60","price":"1.40cr","legal":"na cts","direction":"west","additional":null,"landmark":null,"date":"2026-03-21 00:00:00","type_norm":"Plot","price_val":14000000,"price_unit":"total","area_norm":"Kumarswamy Out"},{"sn":"615","type":"Plot","area":"Kuttalwadi","size":"30*40","price":"15L","legal":"Na panchayat","direction":"North west corner","additional":null,"landmark":"Before yashneel","date":null,"type_norm":"Plot","price_val":1500000,"price_unit":"total","area_norm":"Kuttalwadi"},{"sn":"616","type":"Flat","area":"Kuvempu angar","size":"3bhk","price":"5590 sqft","legal":null,"direction":null,"additional":"2 flats per floor 1834 and 1867 sqft flats possestion in 2027","landmark":"Near kle international school","date":"29th october","type_norm":"Flat","price_val":5590,"price_unit":"total","area_norm":"Kuvempu Angar"},{"sn":"617","type":"plot","area":"Kuvempu nagar","size":"2000sqft","price":"1.09cr","legal":"Na cts","direction":"North or east corner","additional":null,"landmark":"Near by model society","date":"2026-05-02 00:00:00","type_norm":"Plot","price_val":10900000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"618","type":"Bunglow","area":"Kuvempu nagar","size":"40*55","price":"1.10cr","legal":"Na CTS","direction":"East","additional":null,"landmark":"Basaveshwar nagar","date":"2026-04-07 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"619","type":"Bunglow","area":"kuvempu nagar","size":"30*40","price":"1.10cr","legal":"na cts buda","direction":null,"additional":"3bhk duplex 5 years old","landmark":"near kle school","date":"2026-04-26 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"620","type":"Bunglow","area":"kuvempu nagar","size":"30*60","price":"1.60cr","legal":"na cts","direction":"west","additional":"duplex 3bhk with backyard under construction in dec 2026","landmark":"near kle school","date":"2026-03-13 00:00:00","type_norm":"Bungalow","price_val":16000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"621","type":"Bunglow","area":"kuvempu nagar","size":"40*60","price":"1.60cr","legal":"na cts buda","direction":"west","additional":"single floor 2bhk","landmark":"near chikkubagh entrance","date":"2026-05-01 00:00:00","type_norm":"Bungalow","price_val":16000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"622","type":"Bunglow","area":"Kuvempu nagar","size":"40*60","price":"1.75cr","legal":"na cts buda","direction":"west","additional":"single floor 2bhk","landmark":"near kle school","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":17500000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"623","type":"Bunglow","area":"Kuvempu nagar","size":"40*60","price":"1.90cr","legal":"na layout cts","direction":"north","additional":"25 years old current rent 24k 3bhk","landmark":"near jarkiholli home","date":"2026-05-01 00:00:00","type_norm":"Bungalow","price_val":19000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"624","type":"bunglow","area":"Kuvempu nagar","size":"40*60","price":"1.95cr","legal":"Na cts","direction":"north","additional":null,"landmark":"Near by jarkiholli house","date":"2026-05-07 00:00:00","type_norm":"Bungalow","price_val":19500000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"625","type":"Flat","area":"Kuvempu nagar","size":"1600 sqft","price":"1cr","legal":null,"direction":"North","additional":"3 BHK ,4 flats available , 600 sqft garden area, single floor single flat","landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":10000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"626","type":"Bunglow","area":"kuvempu nagar","size":"40*60","price":"2cr","legal":"na cts buda","direction":"North","additional":"25 years old 2bhk","landmark":"near kle school","date":"2026-05-14 00:00:00","type_norm":"Bungalow","price_val":20000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"627","type":"Bunglow","area":"Kuvempu nagar","size":"40x60","price":"3.40cr","legal":"na cts kjp","direction":"south","additional":"4bhk duplex 1 year old fully furnished","landmark":"near kle international school","date":"2026-04-20 00:00:00","type_norm":"Bungalow","price_val":34000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"628","type":"plot","area":"kuvempu nagar","size":"74*97","price":"3.5cr","legal":"na cts azad society plot","direction":"north","additional":null,"landmark":"near kle school","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":35000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"629","type":"Bunglow","area":"Kuvempu nagar","size":"40*60","price":"3cr","legal":"na cts buda","direction":"west","additional":"fully furnished 4bhk 5000sqft builtup","landmark":"near kle international school","date":"2026-03-01 00:00:00","type_norm":"Bungalow","price_val":30000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"630","type":"Plot","area":"Kuvempu nagar","size":"50*80","price":"4cr","legal":"na cts buda","direction":"north","additional":null,"landmark":"on main road","date":"2026-04-10 00:00:00","type_norm":"Plot","price_val":40000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"631","type":"Bunglow","area":"Kuvempu nagar","size":"20*30","price":"50L","legal":"na buda","direction":"south","additional":"1bhk 8k current rent 7 years old","landmark":"in chikkubagh","date":"2026-04-21 00:00:00","type_norm":"Bungalow","price_val":5000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"632","type":"bunglow","area":"kuvempu nagar","size":"20*30","price":"52L","legal":"na cts buda","direction":null,"additional":"2BHK+2bhk external stairs 12 years old","landmark":"near KLE international school","date":"2026-05-16 00:00:00","type_norm":"Bungalow","price_val":5200000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"633","type":"Bunglow","area":"kuvempu nagar","size":"20*30","price":"55L","legal":"na cts","direction":"east","additional":"13 years old duplex 3 bhk","landmark":"chikkubagh","date":"2026-04-13 00:00:00","type_norm":"Bungalow","price_val":5500000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"634","type":"Bunglow","area":"Kuvempu nagar","size":"20*30","price":"75 lakhs","legal":null,"direction":"North","additional":"G floor car parking, 1 st floor1 BHK, 2 nd floor 3 BHK","landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Bungalow","price_val":7500000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"635","type":"Bunglow","area":"kuvempu nagar","size":"20*30","price":"75L","legal":null,"direction":"north east corner","additional":"g+2 3bhk with stilt car parking","landmark":"in chikkubagh","date":"2026-04-11 00:00:00","type_norm":"Bungalow","price_val":7500000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"636","type":"Plot","area":"Kuvempu nagar","size":"30*40","price":"85L","legal":"na layout cts","direction":"south","additional":null,"landmark":"near bhimshi jarkiholli house","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"637","type":"PLot","area":"kuvempu nagar","size":"30* 40","price":"85L","legal":"na cts buda","direction":"west","additional":null,"landmark":"behind kle","date":"pending","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"638","type":"Plot","area":"Kuvempu Nagar","size":"40*60","price":null,"legal":null,"direction":"north west","additional":null,"landmark":null,"date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Kuvempu Nagar"},{"sn":"639","type":"Plot","area":"Kuvempu Nagar","size":"40*60","price":null,"legal":null,"direction":"west","additional":null,"landmark":null,"date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Kuvempu Nagar"},{"sn":"640","type":"Bunglow","area":"Kuvempu Nagar","size":"30*40","price":"1.5cr","legal":"Na CTS buda scheme no 40","direction":"South plot east door","additional":"10 years old building recently furnished in 2022","landmark":"Close to double road bus stop","date":"2026-04-26 00:00:00","type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"641","type":"Bunglow","area":"Kuvempu Nagar","size":"40*60","price":"1.90cr","legal":"NA Buda Layout","direction":"North","additional":"15 yr's old","landmark":null,"date":"2026-04-13 00:00:00","type_norm":"Bungalow","price_val":19000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"642","type":"Bunglow","area":"Kuvempu Nagar","size":"40*60","price":"2.20cr","legal":null,"direction":"North","additional":"3bhk 25 years old bunglow","landmark":"near kle school","date":"2026-04-10 00:00:00","type_norm":"Bungalow","price_val":22000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"643","type":"Plot","area":"Kuvempu Nagar","size":"65*120","price":"3.5cr","legal":"Na layout cts","direction":"West","additional":null,"landmark":"Near hebbalkar office","date":null,"type_norm":"Plot","price_val":35000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"644","type":"Plot","area":"Kuvempu Nagar","size":"50*100","price":"3.5cr","legal":"Azad society na cts kjp","direction":"South","additional":null,"landmark":"Opp kle international school","date":null,"type_norm":"Plot","price_val":35000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"645","type":"Plot","area":"Kuvempu Nagar","size":"30*40","price":"70L","legal":"na cts","direction":"South west","additional":null,"landmark":"Sankalp layout","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"646","type":"Bunglow","area":"Kuvempu Nagar","size":"20*30","price":"75L","legal":null,"direction":null,"additional":null,"landmark":"pending","date":null,"type_norm":"Bungalow","price_val":7500000,"price_unit":"total","area_norm":"Kuvempu Nagar"},{"sn":"647","type":"Plot","area":"Kuvempu Nagar","size":"75*100","price":"confirm the rate","legal":"Na CTS Azad society","direction":"North","additional":null,"landmark":"on 40 feet road","date":"2026-03-07 00:00:00","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Kuvempu Nagar"},{"sn":"648","type":"Bunglow","area":"Kuvempu nagar","size":"40x60","price":null,"legal":null,"direction":"north","additional":"3bhk","landmark":null,"date":null,"type_norm":"Bungalow","price_val":null,"price_unit":null,"area_norm":"Kuvempu Nagar"},{"sn":"649","type":"Plot","area":"Kuvempu Nagar","size":"50*80","price":null,"legal":"na cts","direction":null,"additional":null,"landmark":"scheme no 40","date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Kuvempu Nagar"},{"sn":"650","type":"Plot","area":"Kuvempu Nagar","size":"50*80","price":null,"legal":"na cts","direction":"south west","additional":null,"landmark":"scheme no 40","date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Kuvempu Nagar"},{"sn":"651","type":"Bunglow","area":"Laxmi Nagar","size":"20x30","price":"55 L","legal":"NA layout","direction":"East South Door","additional":"Duplex 3 bedroom 3 toilet kitchen borewell water","landmark":null,"date":"2026-04-13 00:00:00","type_norm":"Bungalow","price_val":5500000,"price_unit":"total","area_norm":"Laxmi Nagar"},{"sn":"652","type":"Bunglow","area":"Laxmi Nagar","size":"30x30","price":"55L","legal":"NA layout","direction":"East","additional":"Duplex 3 bedroom 3 toilet kitchen spacious hall under construction","landmark":"Ganesh temple Laxmi Nagar","date":"pending","type_norm":"Bungalow","price_val":5500000,"price_unit":"total","area_norm":"Laxmi Nagar"},{"sn":"653","type":"Bunglow","area":"Macche","size":"37*60","price":"1.8cr","legal":"Computer utara","direction":null,"additional":"4bhk duplex 7 years old","landmark":"Near by huway","date":"2026-05-02 00:00:00","type_norm":"Bungalow","price_val":18000000,"price_unit":"total","area_norm":"Macche"},{"sn":"654","type":"bunglow","area":"Macche","size":"37*60","price":"1.8cr","legal":"Computer utara","direction":null,"additional":"4bhk duplex 7 years old","landmark":"Near by huway","date":"2026-05-02 00:00:00","type_norm":"Bungalow","price_val":18000000,"price_unit":"total","area_norm":"Macche"},{"sn":"655","type":"Commercial","area":"Macche","size":"52 gunta","price":"11 lakhs per gunta","legal":null,"direction":null,"additional":"Singale owner","landmark":"Main Road","date":"2026-04-22 00:00:00","type_norm":"Commercial","price_val":1100000,"price_unit":"per_gunta","area_norm":"Macche"},{"sn":"656","type":"plot","area":"macche","size":"59*74","price":"64L","legal":"computer uttara","direction":null,"additional":null,"landmark":"navgekar nagar","date":"2026-05-02 00:00:00","type_norm":"Plot","price_val":6400000,"price_unit":"total","area_norm":"Macche"},{"sn":"657","type":"Industrial","area":"Macche","size":"100x208","price":"27L per 5.15cr","legal":"Industrial na","direction":"North east","additional":null,"landmark":"Near kle engineering college","date":"2026-04-14 00:00:00","type_norm":"Industrial","price_val":2700000,"price_unit":"total","area_norm":"Macche"},{"sn":"658","type":"Industrial","area":"Machhe","size":"15 gunta (160*100)","price":null,"legal":"indsutrial na","direction":null,"additional":null,"landmark":"near macche ring road , main road touch","date":null,"type_norm":"Industrial","price_val":null,"price_unit":null,"area_norm":"Machhe"},{"sn":"659","type":"plot","area":"Mahadwar road","size":"14*22","price":"16L","legal":"Na cts layout","direction":"west","additional":null,"landmark":null,"date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":1600000,"price_unit":"total","area_norm":"Mahadwar Road"},{"sn":"660","type":"bunglow","area":"Mahadwar road","size":"15*30","price":"55L","legal":"Na cts layout","direction":"west","additional":null,"landmark":"Near by 3rd cross","date":"2026-05-03 00:00:00","type_norm":"Bungalow","price_val":5500000,"price_unit":"total","area_norm":"Mahadwar Road"},{"sn":"661","type":"Plot","area":"mahalaxmi layout","size":"30*40","price":"35L","legal":"na layout kjp","direction":"south","additional":"6 plots available","landmark":"near sanik nagar","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Mahalaxmi Layout"},{"sn":"662","type":"Plot","area":"Mahalaxmi layout near","size":"30*40","price":"40L","legal":"na kjp","direction":"east","additional":null,"landmark":null,"date":"2026-03-05 00:00:00","type_norm":"Plot","price_val":4000000,"price_unit":"total","area_norm":"Mahalaxmi Layout Near"},{"sn":"663","type":"Plot","area":"Mahalaxmi layout near","size":"30*50","price":null,"legal":"Na","direction":"North east corner","additional":"In bharat nagar near mahalaxmi layout","landmark":null,"date":"pending","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Mahalaxmi Layout Near"},{"sn":"664","type":"Plot","area":"Mahalaxmi Nagar","size":"30*40","price":"35 lakhs","legal":"NA Layout","direction":"East","additional":"3 plots","landmark":"1 st cross","date":"2026-04-16 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Mahalaxmi Nagar"},{"sn":"665","type":"Plot","area":"mahalaxmi nagar","size":"30*40","price":"35L","legal":"na kjp","direction":"east","additional":null,"landmark":"2nd cross","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Mahalaxmi Nagar"},{"sn":"666","type":"Plot","area":"mahalaxmi nagar","size":"30*40","price":"35L","legal":"na kjp","direction":"north","additional":null,"landmark":"3rd cross","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Mahalaxmi Nagar"},{"sn":"667","type":"Plot","area":"Mahalaxmi Nagar","size":"30*40","price":"40L","legal":"na layout kjp","direction":"north","additional":null,"landmark":"3 rd cross","date":"2026-04-16 00:00:00","type_norm":"Plot","price_val":4000000,"price_unit":"total","area_norm":"Mahalaxmi Nagar"},{"sn":"668","type":"Bunglow","area":"Mahalaxmi nagar","size":"20*30","price":"50L","legal":"Na layout","direction":null,"additional":"3bhk Duplex","landmark":"Near ganesh temple mahalaxmi Nagar 2nd cross","date":"2026-04-30 00:00:00","type_norm":"Bungalow","price_val":5000000,"price_unit":"total","area_norm":"Mahalaxmi Nagar"},{"sn":"669","type":"bunglow","area":"mahalaxmi nagar","size":"39*20","price":"55L","legal":"na layout kjp","direction":"east corner","additional":"3bhk duplex","landmark":null,"date":"3rd april","type_norm":"Bungalow","price_val":5500000,"price_unit":"total","area_norm":"Mahalaxmi Nagar"},{"sn":"670","type":"bunglow","area":"mahalaxmi nagar","size":"30*20","price":"55L","legal":"na layout kjp","direction":"east-south corner","additional":"duplex 3bhk","landmark":"near ganeshpur","date":"4th april","type_norm":"Bungalow","price_val":5500000,"price_unit":"total","area_norm":"Mahalaxmi Nagar"},{"sn":"671","type":"plot","area":"mahalaxmi nagar","size":"40*60","price":"70L","legal":"na layout","direction":"west","additional":null,"landmark":"2nd cross","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Mahalaxmi Nagar"},{"sn":"672","type":"Plot with construction","area":"Mahalaxmi nagar","size":"30*40","price":"75L","legal":"na layout kjp","direction":"east","additional":"single floor posh location","landmark":null,"date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Mahalaxmi Nagar"},{"sn":"673","type":"Plot","area":"MAHALAXMI NAGAR","size":"40*67","price":"92L","legal":"NA LAYOUT KJP","direction":"west","additional":null,"landmark":null,"date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":9200000,"price_unit":"total","area_norm":"Mahalaxmi Nagar"},{"sn":"674","type":"Plot","area":"Mahalaxmi Nagar","size":"55*60","price":"1.45cr","legal":"Na layout","direction":"East south corner","additional":null,"landmark":"https://maps.app.goo.gl/B9aCbGxsBKPSFCVV8?g_st=aw","date":null,"type_norm":"Plot","price_val":14500000,"price_unit":"total","area_norm":"Mahalaxmi Nagar"},{"sn":"675","type":"Plot","area":"Mahalaxmi Nagar","size":"30*40","price":"38L","legal":"Na kjp","direction":"West","additional":null,"landmark":null,"date":"2026-04-14 00:00:00","type_norm":"Plot","price_val":3800000,"price_unit":"total","area_norm":"Mahalaxmi Nagar"},{"sn":"676","type":"Bunglow","area":"Mahalaxmi Nagar","size":"30*20","price":"55L","legal":"Na layout","direction":null,"additional":"3bhk Duplex","landmark":"Near ganesh temple mahalaxmi Nagar 2nd cross","date":"2026-04-15 00:00:00","type_norm":"Bungalow","price_val":5500000,"price_unit":"total","area_norm":"Mahalaxmi Nagar"},{"sn":"677","type":"plot","area":"mahantesh nagar","size":"40*60","price":"1.45cr","legal":"Na cts layout","direction":"west","additional":null,"landmark":"nandini dairy","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":14500000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"678","type":"Plot","area":"Mahantesh nagar","size":"40x60","price":"1.50r","legal":"Na cts","direction":"west","additional":null,"landmark":"near kmf dairy","date":null,"type_norm":"Plot","price_val":1.5,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"679","type":"plot","area":"mahantesh nagar","size":"41*55","price":"1.55cr","legal":"Na cts layout","direction":"north","additional":null,"landmark":"sangoli rayanna college","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":15500000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"680","type":"Bunglow","area":"Mahantesh nagar","size":"30*50","price":"1.60cr","legal":"na cts","direction":"east","additional":"2bhk+2bhk 8 years old","landmark":"behind shivteerth apartment","date":"2026-04-12 00:00:00","type_norm":"Bungalow","price_val":16000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"681","type":"plot","area":"mahantesh nagar","size":"60*40","price":"1.65cr","legal":"na cts","direction":"north","additional":null,"landmark":"near love dale school","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":16500000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"682","type":"bunglow","area":"mahantesh nagar","size":"40*60","price":"1.75cr","legal":"na cts","direction":"west","additional":"2BHK+2BHK 20 years","landmark":"near little palms school","date":"2026-04-12 00:00:00","type_norm":"Bungalow","price_val":17500000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"683","type":"PLOT","area":"mahantesh nagar","size":"40*60","price":"1.80cr","legal":"na cts","direction":"north","additional":null,"landmark":"near shabari hotel","date":"2026-04-12 00:00:00","type_norm":"Plot","price_val":18000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"684","type":"Plot","area":"Mahantesh nagar","size":"40*60","price":"1.80cr","legal":"na cts kjp","direction":"east","additional":null,"landmark":"near sbi","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":18000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"685","type":"Plot","area":"mahantesh nagar","size":"40*60","price":"1.90cr","legal":"na cts","direction":"east","additional":null,"landmark":"near government school","date":"pending","type_norm":"Plot","price_val":19000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"686","type":"Block commercial","area":"mahantesh nagar","size":"3200sqft","price":"12k per sqft","legal":null,"direction":null,"additional":"ground floor","landmark":null,"date":"2026-05-13 00:00:00","type_norm":"Commercial","price_val":12000,"price_unit":"per_sqft","area_norm":"Mahantesh Nagar"},{"sn":"687","type":"plotable","area":"mahantesh nagar","size":"3.5 acres","price":"13L per gunta","legal":null,"direction":null,"additional":null,"landmark":"behind shivteerth apartments","date":"2026-05-15 00:00:00","type_norm":"Plotable Land","price_val":1300000,"price_unit":"per_gunta","area_norm":"Mahantesh Nagar"},{"sn":"688","type":"plotable","area":"mahantesh nagar","size":"4.5 acre","price":"15L per gunta","legal":null,"direction":null,"additional":null,"landmark":"near pauskar layout behind shivteerth apartments","date":"2026-04-10 00:00:00","type_norm":"Plotable Land","price_val":1500000,"price_unit":"per_gunta","area_norm":"Mahantesh Nagar"},{"sn":"689","type":"Bunglow","area":"Mahantesh nagar","size":"40*47","price":"2cr","legal":"Na cts","direction":"North","additional":"2 floor 3bhk+3bhk external stars car parking","landmark":"mahant bhavan","date":"2026-04-16 00:00:00","type_norm":"Bungalow","price_val":20000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"690","type":"plot","area":"mahantesh nagar","size":"40*60","price":"3500₹sqft","legal":"na cts","direction":"north east corner","additional":null,"landmark":"behind shivtirth apartments","date":null,"type_norm":"Plot","price_val":3500,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"691","type":"Commercial","area":"Mahantesh nagar","size":"50*80","price":"4.6Cr","legal":"Na CTS","direction":null,"additional":"on double road","landmark":"Near mahantesh Nagar garden","date":"2026-02-27 00:00:00","type_norm":"Commercial","price_val":46000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"692","type":"Commercial","area":"mahantesh nagar","size":"30*68","price":"4000 per sqft","legal":"Na CTS","direction":null,"additional":null,"landmark":"near by gadde layout","date":"2026-05-15 00:00:00","type_norm":"Commercial","price_val":4000,"price_unit":"per_sqft","area_norm":"Mahantesh Nagar"},{"sn":"693","type":"Plot","area":"Mahantesh nagar","size":"30*40","price":"4000₹ per sqft","legal":"na cts","direction":"north","additional":null,"landmark":"behind shivteerth","date":"2026-04-12 00:00:00","type_norm":"Plot","price_val":4000,"price_unit":"per_sqft","area_norm":"Mahantesh Nagar"},{"sn":"694","type":"layout","area":"Mahantesh nagar","size":"30*50","price":"4000₹ per sqft","legal":"na cts","direction":null,"additional":"30*50 and 40*50 plots available","landmark":"behind shivteerth apartments","date":"2026-04-17 00:00:00","type_norm":"Layout","price_val":4000,"price_unit":"per_sqft","area_norm":"Mahantesh Nagar"},{"sn":"695","type":"flat","area":"mahantesh nagar","size":"1100sqft","price":"40L","legal":null,"direction":null,"additional":"5th floor new flat","landmark":"near love dale school","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":4000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"696","type":"Flat","area":"Mahantesh nagar","size":"1080 sqft","price":"45 lakhs","legal":null,"direction":"East","additional":"2 BHK","landmark":"Near Vishal megha mart","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":4500000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"697","type":"Flat","area":"Mahantesh nagar","size":"2bhk","price":"4500sqft","legal":null,"direction":null,"additional":null,"landmark":null,"date":null,"type_norm":"Flat","price_val":4500,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"698","type":"Flat","area":"Mahantesh nagar","size":"2bhk 3bhk","price":"4501 persqft","legal":null,"direction":null,"additional":null,"landmark":"near nandini dairy","date":"2026-02-18 00:00:00","type_norm":"Flat","price_val":4501,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"699","type":"plot","area":"mahantesh nagar","size":"30*50","price":"50L","legal":"na layout cts","direction":"east","additional":null,"landmark":"in gadde layout behind shivteerth apartment","date":"2026-04-12 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"700","type":"Flat","area":"Mahantesh Nagar","size":"2bhk","price":"52L and 78L","legal":null,"direction":null,"additional":"2bhk 1060sqft 52 lakhs 2bhk 1578 sqft 68 lakhs","landmark":"near sector 12 garden","date":"29th october","type_norm":"Flat","price_val":5200000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"701","type":"Flat","area":"Mahantesh nagar","size":null,"price":"6 Cr.","legal":null,"direction":null,"additional":"Whole ApprtmentBasement Car parking, G floor commercial, 2 3 4 floor flats, 5 floor pentahouse","landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":60000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"702","type":"Flat","area":"Mahantesh nagar","size":"1565 sqft","price":"65 lakhs","legal":null,"direction":"West","additional":"3 BHK","landmark":"Near Vishal megha mart","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":6500000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"703","type":"Flat","area":"Mahantesh nagar","size":null,"price":"65L","legal":null,"direction":null,"additional":null,"landmark":"near sbi","date":"2026-03-23 00:00:00","type_norm":"Flat","price_val":6500000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"704","type":"Flat","area":"mahantesh nagar","size":"2200sqft","price":"67L","legal":null,"direction":null,"additional":"4 years 3bhk","landmark":"near sbi","date":"2026-04-11 00:00:00","type_norm":"Flat","price_val":6700000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"705","type":"Plot","area":"mahantesh nagar","size":"40*50","price":"67L","legal":"na layout cts","direction":null,"additional":null,"landmark":"in shivam layout near malini nagar","date":"pending","type_norm":"Plot","price_val":6700000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"706","type":"Plot","area":"Mahantesh nagar","size":"30*40","price":"70 lakhs","legal":"NA Layout CTS","direction":"South","additional":null,"landmark":"Near Mahesh PU College","date":"pending","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"707","type":"plot","area":"mahantesh nagar","size":"30*40","price":"80L","legal":"na cts","direction":"north","additional":null,"landmark":"near love dale school","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":8000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"708","type":"plot","area":"mahantesh nagar","size":"30*40","price":"85L","legal":"na cts","direction":"north east","additional":null,"landmark":"near love dale school","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"709","type":"Flat","area":"Mahantesh nagar","size":"2300sqft","price":"90L","legal":null,"direction":null,"additional":"duplex 3bhk","landmark":"near love dale school","date":"pending","type_norm":"Flat","price_val":9000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"710","type":"Bunglow","area":"Mahantesh nagar","size":"30*40","price":null,"legal":null,"direction":null,"additional":"Ground+ 2","landmark":null,"date":"2026-11-26 00:00:00","type_norm":"Bungalow","price_val":null,"price_unit":null,"area_norm":"Mahantesh Nagar"},{"sn":"711","type":"Jv","area":"Mahantesh Nagar","size":"25 gunta","price":null,"legal":"na cts kjp","direction":null,"additional":"2 cr refundable, 25 lakhs non refundable","landmark":"near shruti Appatment","date":"2026-05-14 00:00:00","type_norm":"Jv","price_val":null,"price_unit":null,"area_norm":"Mahantesh Nagar"},{"sn":"712","type":"Commercial","area":"mahantesh nagar","size":"12000sqft builtup","price":null,"legal":"na cts","direction":null,"additional":"college campus","landmark":"near mahant bhavan","date":"pending","type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Mahantesh Nagar"},{"sn":"713","type":"Flat","area":"Mahantesh nagar","size":"2bhk and penthouse","price":null,"legal":null,"direction":null,"additional":"1080sqft all floor available, penthouse 1600 sqft Duplex 3bhk","landmark":"Behind vishal megamart","date":null,"type_norm":"Flat","price_val":null,"price_unit":null,"area_norm":"Mahantesh Nagar"},{"sn":"714","type":"Bunglow","area":"Mahantesh Nagar","size":"30*40","price":"1.20 Cr","legal":"Na layout cts","direction":"East","additional":"G+2, 2bhk 3 floors, 7 years old","landmark":"Near nandini dairy","date":"2026-04-14 00:00:00","type_norm":"Bungalow","price_val":12000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"715","type":"Bunglow","area":"Mahantesh Nagar","size":"30*45","price":"1.35cr","legal":"Na cts","direction":"North","additional":"22 years old building newly renovated,","landmark":"Near Jain basti","date":"2026-05-12 00:00:00","type_norm":"Bungalow","price_val":13500000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"716","type":"Plot","area":"Mahantesh Nagar","size":"40*60","price":"1.70 Cr","legal":"na cts","direction":"south","additional":null,"landmark":"near poornima bar","date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":17000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"717","type":"Plot","area":"Mahantesh Nagar","size":"40*60","price":"1.75cr","legal":"Na CTS buda","direction":"East","additional":null,"landmark":"Near nandini I dairy 60 feet roadb","date":"pending","type_norm":"Plot","price_val":17500000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"718","type":"Commercial","area":"Mahantesh Nagar","size":"20*60","price":"1cr","legal":"Na CTS","direction":"North","additional":null,"landmark":"Near surbhi hotel","date":null,"type_norm":"Commercial","price_val":10000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"719","type":"Plot","area":"Mahantesh Nagar","size":"46*120","price":"2.70cr","legal":"Na cts","direction":"South","additional":null,"landmark":"Near love dale school","date":"pending","type_norm":"Plot","price_val":27000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"720","type":"Commercial","area":"Mahantesh Nagar","size":"40*60","price":"2cr","legal":"Na CTS","direction":"South","additional":null,"landmark":"Near nandini dairy","date":null,"type_norm":"Commercial","price_val":20000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"721","type":"Plot","area":"Mahantesh Nagar","size":"40*40","price":"3500₹ per sqft","legal":"Na layout cts","direction":"north","additional":null,"landmark":"In gadde layout","date":"2026-04-12 00:00:00","type_norm":"Plot","price_val":3500,"price_unit":"per_sqft","area_norm":"Mahantesh Nagar"},{"sn":"722","type":"Plot","area":"Mahantesh Nagar","size":"40*50","price":"3800₹ per sqft","legal":"Na cts","direction":"South west corner","additional":null,"landmark":"In malini Nagar","date":"2026-04-08 00:00:00","type_norm":"Plot","price_val":3800,"price_unit":"per_sqft","area_norm":"Mahantesh Nagar"},{"sn":"723","type":"Plot","area":"Mahantesh Nagar","size":"30*40","price":"75L","legal":"Na cts","direction":"South","additional":null,"landmark":"Near Mahesh Pu college","date":"2026-04-22 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"724","type":"Plot","area":"Mahantesh Nagar","size":"30*40","price":"90L","legal":"Na cts","direction":"West","additional":null,"landmark":"Near nandini dairy","date":"2026-04-18 00:00:00","type_norm":"Plot","price_val":9000000,"price_unit":"total","area_norm":"Mahantesh Nagar"},{"sn":"725","type":"Commercial","area":"Mahantesh Nagar","size":"2000 sqft","price":null,"legal":null,"direction":null,"additional":null,"landmark":"Opp samudra hotel","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Mahantesh Nagar"},{"sn":"726","type":"plot","area":"Mahatma fule road","size":"40*50","price":"1.35cr","legal":"Na cts layout","direction":"North","additional":null,"landmark":null,"date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":13500000,"price_unit":"total","area_norm":"Mahatma Fule Road"},{"sn":"727","type":"Commercial","area":"Mahatma fule road","size":"4 gunta","price":null,"legal":"Na CTS","direction":null,"additional":"For long lease available, terms will be","landmark":"Opp bluray","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Mahatma Fule Road"},{"sn":"728","type":"Block commercial","area":"Mahatma fule road","size":"30*70","price":"1.3cr","legal":"Na CTS","direction":"South","additional":null,"landmark":"Closed road","date":null,"type_norm":"Commercial","price_val":13000000,"price_unit":"total","area_norm":"Mahatma Fule Road"},{"sn":"729","type":"Block commercial","area":"Mahatma fule road","size":"1910sqft","price":"14.5K per sqft","legal":"Na CTS","direction":"South","additional":"Ground floor","landmark":null,"date":null,"type_norm":"Commercial","price_val":14500,"price_unit":"per_sqft","area_norm":"Mahatma Fule Road"},{"sn":"730","type":"Block commercial","area":"Mahatmafule road","size":"All sizes available","price":"9k first floor, 8k second floor 7k third floor and 6k fourth floor","legal":null,"direction":null,"additional":"All floors available except ground","landmark":"On mahatmafule road","date":"2026-05-13 00:00:00","type_norm":"Commercial","price_val":9000,"price_unit":"total","area_norm":"Mahatmafule Road"},{"sn":"731","type":"Bunglow","area":"mahaveer Nagar","size":"40*40","price":"1.15cr","legal":"panchayt","direction":"east","additional":"2floor GF 1bhk+2bhk","landmark":"near behind shagun garden","date":null,"type_norm":"Bungalow","price_val":11500000,"price_unit":"total","area_norm":"Mahaveer Nagar"},{"sn":"732","type":"Bunglow","area":"Mahaveer nagar","size":"35*60","price":"1.50cr","legal":"b kjhata subregister","direction":null,"additional":"1700sqft builtup","landmark":"near udyambagh","date":"2026-04-30 00:00:00","type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"Mahaveer Nagar"},{"sn":"733","type":"plot","area":"mahaveer nagar","size":"1152sq","price":"30L","legal":"computer utara","direction":"west","additional":null,"landmark":null,"date":"2026-05-16 00:00:00","type_norm":"Plot","price_val":3000000,"price_unit":"total","area_norm":"Mahaveer Nagar"},{"sn":"734","type":"plot","area":"mahaveer nagar","size":"30*60","price":"40L","legal":null,"direction":null,"additional":null,"landmark":"near sc motors","date":"2026-04-28 00:00:00","type_norm":"Plot","price_val":4000000,"price_unit":"total","area_norm":"Mahaveer Nagar"},{"sn":"735","type":"Industrial","area":"Majgaon","size":"50*80","price":"1.25cr","legal":null,"direction":"East","additional":null,"landmark":"Near kkb foundry","date":null,"type_norm":"Industrial","price_val":12500000,"price_unit":"total","area_norm":"Majgaon"},{"sn":"736","type":"Bunglow","area":"Malini nagar","size":"30*46","price":"1.25 cr.","legal":null,"direction":"East","additional":"6 yr's old , Duplex","landmark":"Near surabhi hotel","date":"2026-05-03 00:00:00","type_norm":"Bungalow","price_val":12500000,"price_unit":"total","area_norm":"Malini Nagar"},{"sn":"737","type":"Plot","area":"Malini nagar","size":"40*50","price":"90L","legal":"na cts","direction":"South west corner","additional":null,"landmark":null,"date":"2026-04-24 00:00:00","type_norm":"Plot","price_val":9000000,"price_unit":"total","area_norm":"Malini Nagar"},{"sn":"738","type":"Plot","area":"Malini nagar","size":"40*50","price":"92L","legal":"na cts kjp","direction":"south","additional":null,"landmark":null,"date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":9200000,"price_unit":"total","area_norm":"Malini Nagar"},{"sn":"739","type":"Plot","area":"Mandloi","size":"55*65","price":"2500₹ per sqft","legal":"Na layout","direction":"South","additional":null,"landmark":"Near joshi school","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":2500,"price_unit":"per_sqft","area_norm":"Mandloi"},{"sn":"740","type":"Plot","area":"Mandoli","size":"30*42","price":"32L","legal":null,"direction":null,"additional":null,"landmark":"100 from sairaj lawns","date":"pending","type_norm":"Plot","price_val":3200000,"price_unit":"total","area_norm":"Mandoli"},{"sn":"741","type":"bunglow","area":"mandoli road","size":"40*45","price":"1.35cr","legal":"na layout","direction":"north","additional":"2600sqft 4bhk new","landmark":"near hangout hotel","date":"2026-04-14 00:00:00","type_norm":"Bungalow","price_val":13500000,"price_unit":"total","area_norm":"Mandoli Road"},{"sn":"742","type":"Plot","area":"mandoli road","size":"30*40","price":"15L","legal":"bond","direction":"north","additional":null,"landmark":"near hangout","date":"pending","type_norm":"Plot","price_val":1500000,"price_unit":"total","area_norm":"Mandoli Road"},{"sn":"743","type":"Plot","area":"Mandoli road","size":"1280sqft","price":"2200₹ per sqft","legal":"Na layout","direction":null,"additional":"4 plots, 2 east and 2 west facving available","landmark":"near sairaj lawns","date":"pending","type_norm":"Plot","price_val":2200,"price_unit":"per_sqft","area_norm":"Mandoli Road"},{"sn":"744","type":"Layout","area":"Mandoli road","size":"30*40 and 30*50 available","price":"2500 per sqft","legal":"na layout panchayat","direction":null,"additional":"tar road, gutter","landmark":"near sairaj lawns","date":"pending","type_norm":"Layout","price_val":2500,"price_unit":"per_sqft","area_norm":"Mandoli Road"},{"sn":"745","type":"Plot","area":"mandoli road","size":"30*40","price":"32L","legal":"na layout","direction":"east","additional":null,"landmark":"behind hangout hotel","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":3200000,"price_unit":"total","area_norm":"Mandoli Road"},{"sn":"746","type":"Plot","area":"Mandoli Road","size":"27.5*40","price":"35 lakhs","legal":"Buda","direction":"South","additional":"Opp Hangout hotel","landmark":null,"date":"24 Aapril","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Mandoli Road"},{"sn":"747","type":"flat","area":"mandoli road","size":"900sqft","price":"42L","legal":null,"direction":"west","additional":"8 years old 2bhk 3rd floors","landmark":"nearby galaxy hall","date":"2026-05-09 00:00:00","type_norm":"Flat","price_val":4200000,"price_unit":"total","area_norm":"Mandoli Road"},{"sn":"748","type":"plot","area":"mandoli road","size":"30*40","price":"50L","legal":"na cts","direction":null,"additional":null,"landmark":"near amrutha vidhyalaya","date":"2026-05-13 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Mandoli Road"},{"sn":"749","type":"Plot","area":"Maratha colony","size":"40*60","price":"4500 per sqft","legal":"Na cts","direction":"East","additional":null,"landmark":"hindalga maratha colony","date":"pending","type_norm":"Plot","price_val":4500,"price_unit":"per_sqft","area_norm":"Maratha Colony"},{"sn":"750","type":"flat","area":"Maratha colony","size":"2450sqft","price":"4700 per sqft","legal":null,"direction":"north","additional":"Penthouse 3 BHK 6 years old","landmark":"near by panchamrut hotel","date":"2026-05-12 00:00:00","type_norm":"Flat","price_val":4700,"price_unit":"per_sqft","area_norm":"Maratha Colony"},{"sn":"751","type":"Plot","area":"Maratha colony","size":"7000sqft","price":"4000₹ per sqft","legal":"Na CTS kjp","direction":"East","additional":null,"landmark":"Sankalp layout","date":"2026-03-27 00:00:00","type_norm":"Plot","price_val":4000,"price_unit":"per_sqft","area_norm":"Maratha Colony"},{"sn":"752","type":"Plot","area":"Maratha colony","size":"4700sqft","price":"4500₹ per sqft","legal":"Na CTS kjp","direction":"East","additional":null,"landmark":"Sankalp layout","date":"2026-03-27 00:00:00","type_norm":"Plot","price_val":4500,"price_unit":"per_sqft","area_norm":"Maratha Colony"},{"sn":"753","type":"Plot","area":"Marihal","size":"28 guntas","price":"7L per gunta","legal":"Na","direction":null,"additional":null,"landmark":"Near Marihal Police station","date":null,"type_norm":"Plot","price_val":700000,"price_unit":"per_gunta","area_norm":"Marihal"},{"sn":"754","type":"Plot","area":"Markandeya nagar","size":"20*60","price":"38L","legal":"Na cts","direction":"South","additional":null,"landmark":null,"date":null,"type_norm":"Plot","price_val":3800000,"price_unit":"total","area_norm":"Markandeya Nagar"},{"sn":"755","type":"Block commercial","area":"maruti galli","size":"3500sqft","price":"2.5cr","legal":null,"direction":null,"additional":"1st floor","landmark":null,"date":"2026-05-16 00:00:00","type_norm":"Commercial","price_val":25000000,"price_unit":"total","area_norm":"Maruti Galli"},{"sn":"756","type":"Bunglow","area":"Maruti Nagar","size":"20*40","price":"40L","legal":"B khata","direction":"West plot","additional":"1bhk 10 years","landmark":"Near SC motors","date":"2026-03-23 00:00:00","type_norm":"Bungalow","price_val":4000000,"price_unit":"total","area_norm":"Maruti Nagar"},{"sn":"757","type":"Layout","area":"Modaga","size":"30*40","price":"20L","legal":"Na layout kjp","direction":"East and west facing available","additional":"Tar Road, gutter, water line, street lights at 1645 per sqft","landmark":"Near marihal","date":"pending","type_norm":"Layout","price_val":2000000,"price_unit":"total","area_norm":"Modaga"},{"sn":"758","type":"Jv","area":"Mudhol JV","size":"55*80","price":null,"legal":"Na layout","direction":"north east","additional":null,"landmark":"Teachers Colony. Manhur road","date":"2026-05-16 00:00:00","type_norm":"Jv","price_val":null,"price_unit":null,"area_norm":"Mudhol Jv"},{"sn":"759","type":"Bunglow","area":"Muralidhar Colony","size":"30*40","price":"1CR","legal":"NA buda plot","direction":"North west facing","additional":"GF parking 1bhk+2bhk","landmark":"IN MURLIDHAR COLONY","date":"2026-04-23 00:00:00","type_norm":"Bungalow","price_val":10000000,"price_unit":"total","area_norm":"Muralidhar Colony"},{"sn":"760","type":"Plot","area":"Mutaga","size":"30*40","price":"3200 per sqft","legal":null,"direction":"North","additional":"2 plots North, 2 plots South","landmark":"Bear Bharatesh Polytechnic college","date":"2026-05-13 00:00:00","type_norm":"Plot","price_val":3200,"price_unit":"per_sqft","area_norm":"Mutaga"},{"sn":"761","type":"Bunglow","area":"Mutaga","size":"30*40","price":"55 lakhs","legal":"NA Layout","direction":"North facing","additional":"2BHK, 4 yr'sold","landmark":"near airport road, Mutaga","date":"2026-05-13 00:00:00","type_norm":"Bungalow","price_val":5500000,"price_unit":"total","area_norm":"Mutaga"},{"sn":"762","type":"Bunglow","area":"Mutaga","size":"30*40","price":"85 lakhs","legal":"NA Layout","direction":"North facing","additional":"4 BHK newly constructed","landmark":"near airport road, Mutaga","date":"2026-05-13 00:00:00","type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Mutaga"},{"sn":"763","type":"Bunglow","area":"Mutaga","size":"30*40","price":"85lakhs","legal":"NA Layout","direction":"West (door North)","additional":"1120 sqft , 4 Bhk newly","landmark":"Gokul nagar","date":"2026-05-02 00:00:00","type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Mutaga"},{"sn":"764","type":"Bunglow","area":"Mutga","size":"40*38","price":"85L","legal":"Na layout kjp","direction":"South plot east door","additional":"Single floor 2bhk","landmark":"Near bhartesh college","date":"pending","type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Mutga"},{"sn":"765","type":"Commercial","area":"Mutga","size":"15 gunta","price":null,"legal":null,"direction":null,"additional":"commercial single na","landmark":"airport road","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Mutga"},{"sn":"766","type":"Commercial","area":"Mutga","size":"30 gunta","price":null,"legal":null,"direction":null,"additional":null,"landmark":"airport road","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Mutga"},{"sn":"767","type":"Industrial","area":"Mutga","size":"70 gunta (150*490)","price":null,"legal":"Commercial Na","direction":null,"additional":null,"landmark":"airport road","date":null,"type_norm":"Industrial","price_val":null,"price_unit":null,"area_norm":"Mutga"},{"sn":"768","type":"Plot","area":"Mutga","size":"40*60","price":null,"legal":"Na layout","direction":null,"additional":null,"landmark":"Backside Indian dhaba","date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Mutga"},{"sn":"769","type":"Plotable","area":"Nadagd","size":"48gunta","price":"4.5 L gunta","legal":"Non NA","direction":null,"additional":"Khanapur Nanded Main Road touch na plot table best investment","landmark":"MG college Near Bharat petrol pump","date":null,"type_norm":"Plotable Land","price_val":450000,"price_unit":"total","area_norm":"Nadagd"},{"sn":"770","type":"flat","area":"Nanawadi","size":"2400sqft","price":"1.10cr","legal":null,"direction":null,"additional":"4th floor fully furnished","landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":11000000,"price_unit":"total","area_norm":"Nanawadi"},{"sn":"771","type":"Plot","area":"Nanawadi","size":"50*80","price":"1.20cr","legal":"na layout kjp khb","direction":"East","additional":null,"landmark":"near angadi college","date":"2026-05-01 00:00:00","type_norm":"Plot","price_val":12000000,"price_unit":"total","area_norm":"Nanawadi"},{"sn":"772","type":"bunglow","area":"nanawadi","size":"40*60","price":"1.20cr","legal":"b khata","direction":null,"additional":"3bhk dupplex fully furnished","landmark":"near angadi college","date":"2026-05-17 00:00:00","type_norm":"Bungalow","price_val":12000000,"price_unit":"total","area_norm":"Nanawadi"},{"sn":"773","type":"Bunglow","area":"Nanawadi","size":"850sqft","price":"1.40cr","legal":"Na layout","direction":"West","additional":"2243sqft builtup, basement ground floor, hall kitchen powder room, first floor 2 master bedrooms a 2nd floor 2 master bedrooms nd 4bhk ,12 years old","landmark":"Located in Bella vista","date":"pending","type_norm":"Bungalow","price_val":14000000,"price_unit":"total","area_norm":"Nanawadi"},{"sn":"774","type":"Plot","area":"Nanawadi","size":"62*65","price":"2:20cr","legal":null,"direction":null,"additional":null,"landmark":"near ayappa swami temple","date":"pending","type_norm":"Plot","price_val":2,"price_unit":"total","area_norm":"Nanawadi"},{"sn":"775","type":"Layout","area":"Nanawadi","size":"30*40 40*60","price":"3000₹ per sqft","legal":"Na kjp buda","direction":"All facing available","additional":null,"landmark":"Near Angadi college, behind boys hostel","date":"2026-05-13 00:00:00","type_norm":"Layout","price_val":3000,"price_unit":"per_sqft","area_norm":"Nanawadi"},{"sn":"776","type":"Jv","area":"Nanawadi","size":"20 Gunta","price":"40*60","legal":null,"direction":null,"additional":null,"landmark":null,"date":"2026-10-29 00:00:00","type_norm":"Jv","price_val":40,"price_unit":"total","area_norm":"Nanawadi"},{"sn":"777","type":"Flat","area":"Nanawadi","size":"no gst","price":"4500sqft flat and 4800 for penthouse","legal":null,"direction":null,"additional":"1bhk 619sqft, 2bhk 1071sqft, 1600sqft 3bhk penthouses","landmark":null,"date":null,"type_norm":"Flat","price_val":4500,"price_unit":"total","area_norm":"Nanawadi"},{"sn":"778","type":"Flat","area":"nanawadi","size":"1320sqft","price":"60L","legal":null,"direction":null,"additional":"fully furnished ground floor","landmark":"near watve colony","date":"pending","type_norm":"Flat","price_val":6000000,"price_unit":"total","area_norm":"Nanawadi"},{"sn":"779","type":"Plot","area":"Nanawadi","size":"40*60","price":"61Lakhs","legal":"Na khb","direction":"South","additional":null,"landmark":"Opp angadi college khb layout","date":"2026-04-15 00:00:00","type_norm":"Plot","price_val":6100000,"price_unit":"total","area_norm":"Nanawadi"},{"sn":"780","type":"Plot","area":"nanawadi","size":"40*60","price":"65L","legal":"na layout computer utara","direction":"north","additional":null,"landmark":"near angadi college","date":"2026-04-15 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Nanawadi"},{"sn":"781","type":"Plot","area":"Nanawadi","size":"40*60","price":"75L","legal":"Na layout kjp","direction":"North","additional":"samadevi layout","landmark":"Near Angadi college","date":"2026-04-25 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Nanawadi"},{"sn":"782","type":"plot","area":"nanawadi","size":"5 gunta","price":null,"legal":"7/12 utara","direction":null,"additional":"farmhouse plots","landmark":"near angadi college","date":"2026-04-11 00:00:00","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Nanawadi"},{"sn":"783","type":"flat","area":"nanawadi","size":"2bhk","price":null,"legal":null,"direction":null,"additional":"1000 and 1200sqft available","landmark":"near ayappa swami temple a","date":"2026-05-11 00:00:00","type_norm":"Flat","price_val":null,"price_unit":null,"area_norm":"Nanawadi"},{"sn":"784","type":"Flat","area":"Nanawadi","size":"1200sqft","price":null,"legal":null,"direction":null,"additional":"2bhk 2nd floor fully furnished, 10 years old","landmark":"Near desai farms","date":"pending","type_norm":"Flat","price_val":null,"price_unit":null,"area_norm":"Nanawadi"},{"sn":"785","type":"plot","area":"Nanawadi","size":"17.5 gunta","price":null,"legal":null,"direction":null,"additional":null,"landmark":"beside suresh angadi college","date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Nanawadi"},{"sn":"786","type":"Jv","area":"Nandgad","size":"8 acre","price":null,"legal":null,"direction":null,"additional":"Refundable 50L.","landmark":null,"date":"2026-05-09 00:00:00","type_norm":"Jv","price_val":null,"price_unit":null,"area_norm":"Nandgad"},{"sn":"787","type":"Plot","area":"Nanwadi","size":"50*80","price":"1.50cr","legal":"na layout kjp khb","direction":"south east corner","additional":null,"landmark":"near angadi college","date":"2026-05-01 00:00:00","type_norm":"Plot","price_val":15000000,"price_unit":"total","area_norm":"Nanwadi"},{"sn":"788","type":"Commercial","area":"Nargundkar bhave chowk","size":"18*30 with 30 width","price":"3 shops","legal":"Na CTS","direction":"3 shops of 10 feet each","additional":"Near shani mandir Near chirmure factory","landmark":null,"date":"2026-05-16 00:00:00","type_norm":"Commercial","price_val":3,"price_unit":"total","area_norm":"Nargundkar Bhave Chowk"},{"sn":"789","type":"Bunglow","area":"Nazar camp","size":"30*40","price":"65 lakhs","legal":"NA subregisterd","direction":null,"additional":"3 Floor","landmark":"3rd cross","date":"2026-04-07 00:00:00","type_norm":"Bungalow","price_val":6500000,"price_unit":"total","area_norm":"Nazar Camp"},{"sn":"790","type":"Commercial","area":"near sc motors","size":"27 gunta","price":"40L per gunta","legal":"commercial","direction":null,"additional":null,"landmark":"near sc motors","date":"2026-04-23 00:00:00","type_norm":"Commercial","price_val":4000000,"price_unit":"per_gunta","area_norm":"Near Sc Motors"},{"sn":"791","type":"Block Commercial","area":"Nehru nagar","size":"1500sqft","price":"1.80cr","legal":"na cts","direction":null,"additional":"11k per sqft ground floor","landmark":"dmart line","date":"2026-04-30 00:00:00","type_norm":"Commercial","price_val":18000000,"price_unit":"total","area_norm":"Nehru Nagar"},{"sn":"792","type":"block commercial","area":"nehru nagar","size":"varies","price":"13k per sqft ground floor","legal":null,"direction":null,"additional":null,"landmark":"near dmart","date":"2026-05-12 00:00:00","type_norm":"Commercial","price_val":13000,"price_unit":"per_sqft","area_norm":"Nehru Nagar"},{"sn":"793","type":"flat","area":"nehru nagar","size":"1250sqft","price":"5000 per sqft","legal":null,"direction":null,"additional":"2 flats per floor","landmark":"near dmart","date":"2026-05-12 00:00:00","type_norm":"Flat","price_val":5000,"price_unit":"per_sqft","area_norm":"Nehru Nagar"},{"sn":"794","type":"FLAT","area":"NEHRU NAGAR","size":"1200SQFT","price":"50L","legal":null,"direction":null,"additional":"3BHK 6 YEAR OLD","landmark":"NEAR SHAIKH COLLEGE","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":5000000,"price_unit":"total","area_norm":"Nehru Nagar"},{"sn":"795","type":"Flat","area":"nehru nagar","size":"1200sqft","price":"53L","legal":null,"direction":null,"additional":"2nd floor ready to move 25k current rental income 7 years old","landmark":"near shaikh college","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":5300000,"price_unit":"total","area_norm":"Nehru Nagar"},{"sn":"796","type":"FLAT","area":"nehru nagar","size":"1000₹ persqft","price":"5500₹ persqft","legal":null,"direction":null,"additional":"1 available","landmark":"near aditya arcade","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":5500,"price_unit":"total","area_norm":"Nehru Nagar"},{"sn":"797","type":"Bunglow","area":"Nehru Nagar","size":"35*65","price":"95L","legal":"Na CTS","direction":null,"additional":"Na cts","landmark":"Kardi hospital","date":"2026-04-30 00:00:00","type_norm":"Bungalow","price_val":9500000,"price_unit":"total","area_norm":"Nehru Nagar"},{"sn":"798","type":"Block commercial","area":"Nehru Nagar","size":null,"price":null,"legal":null,"direction":null,"additional":"1000 and 2000 sqft on ground floor at 13k per sqft","landmark":"First cross behind ramdev near croma","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Nehru Nagar"},{"sn":"799","type":"Flat","area":"Nehru Nagar","size":null,"price":null,"legal":null,"direction":null,"additional":"1040 2bhks two flats per floor.","landmark":"First cross behind ramdev near croma","date":null,"type_norm":"Flat","price_val":null,"price_unit":null,"area_norm":"Nehru Nagar"},{"sn":"800","type":"Bunglow","area":"Old gandhinagar","size":"10*65","price":"16L","legal":"na cts","direction":"south","additional":"1bhk+1bhk","landmark":"near sankam hotel","date":"2026-04-16 00:00:00","type_norm":"Bungalow","price_val":1600000,"price_unit":"total","area_norm":"Old Gandhinagar"},{"sn":"801","type":"Block Commercial","area":"Old Mahatma fule road","size":"700 sqft","price":"35L first floor 30L second floor","legal":null,"direction":null,"additional":"Pre rented for 10k per floor, 2nd floor. And 3rd floor","landmark":"Old Mahatma fule road","date":"pending","type_norm":"Commercial","price_val":3500000,"price_unit":"total","area_norm":"Old Mahatma Fule Road"},{"sn":"802","type":"Plot","area":"Old PB road","size":"5.5 gunta","price":"10 lakh per gunta","legal":null,"direction":null,"additional":null,"landmark":"Yadurappa marg","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":1000000,"price_unit":"per_gunta","area_norm":"Old Pb Road"},{"sn":"803","type":"Block Commercial","area":"Old pb road","size":"300sqft","price":"35L","legal":null,"direction":null,"additional":"g+1 total 600sqft","landmark":"Near bridge","date":"2026-05-09 00:00:00","type_norm":"Commercial","price_val":3500000,"price_unit":"total","area_norm":"Old Pb Road"},{"sn":"804","type":"Plot","area":"old pb road","size":"5.75 gunta","price":"75L per gunta","legal":"na cts","direction":null,"additional":null,"landmark":null,"date":"2026-02-28 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"per_gunta","area_norm":"Old Pb Road"},{"sn":"805","type":"Plot","area":"Old Pb Road","size":"12x48\\\\ 25*60 L shape","price":"80 per gunta final","legal":"Na cts","direction":"East","additional":null,"landmark":"Mahendra showroom petrol pump","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":80,"price_unit":"per_gunta","area_norm":"Old Pb Road"},{"sn":"806","type":"Commercial","area":"Old pb road","size":"38 gunta","price":null,"legal":null,"direction":null,"additional":null,"landmark":"near patson showroom","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Old Pb Road"},{"sn":"807","type":"Bunglow","area":"Om nagar","size":"1407sqft","price":"1.40cr","legal":"Na cts kjp","direction":"West","additional":"Single floor bhk 1200 sqft tv unit kitchen, pop in all rooms","landmark":"Near patson","date":"2026-04-29 00:00:00","type_norm":"Bungalow","price_val":14000000,"price_unit":"total","area_norm":"Om Nagar"},{"sn":"808","type":"Bunglow","area":"Om nagar","size":"30*50","price":"1.5cr","legal":"B khata subregistrar","direction":"East","additional":null,"landmark":"1st cross","date":null,"type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"Om Nagar"},{"sn":"809","type":"Plot","area":"Om nagar","size":"25*45","price":"35L","legal":"Bond","direction":"East","additional":null,"landmark":"Near mandir","date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Om Nagar"},{"sn":"810","type":"Block Commercial","area":"Pangul galli","size":"380sqft","price":"80L","legal":"Cts","direction":"South","additional":"Backside located","landmark":"Near ashwathama mandir","date":"pending","type_norm":"Commercial","price_val":8000000,"price_unit":"total","area_norm":"Pangul Galli"},{"sn":"811","type":"Bunglow","area":"Pant balekundri","size":"30*40","price":"1.10cr","legal":"NA Kjp","direction":null,"additional":"1 st 2 BHK, 2 nd 2 BHK, 3 rd 1 BHK full fyrnished 3 years old","landmark":"Balekundri","date":"2026-05-11 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Pant Balekundri"},{"sn":"812","type":"Bunglow","area":"PANT balekundri","size":"30*40","price":"60L","legal":"Na cts","direction":"east","additional":"ground floor 2bhk","landmark":"Near Honnali villege","date":"2026-04-15 00:00:00","type_norm":"Bungalow","price_val":6000000,"price_unit":"total","area_norm":"Pant Balekundri"},{"sn":"813","type":"Bunglow","area":"Pant Nagar","size":"30*40","price":"1.10 cr","legal":"Na layout","direction":"South","additional":"2bhk 4 years old home","landmark":null,"date":"2026-04-09 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Pant Nagar"},{"sn":"814","type":"Bunglow","area":"Pant Nagar","size":"30*40","price":"65L","legal":"NA KJP","direction":"North","additional":"2 bhk new","landmark":null,"date":"2026-04-10 00:00:00","type_norm":"Bungalow","price_val":6500000,"price_unit":"total","area_norm":"Pant Nagar"},{"sn":"815","type":"Bunglow","area":"Pant Nagar","size":"20*31","price":"65L","legal":"Na layout","direction":"North","additional":"Duplex 3bhk","landmark":"Near airport","date":null,"type_norm":"Bungalow","price_val":6500000,"price_unit":"total","area_norm":"Pant Nagar"},{"sn":"816","type":"Plot","area":"Pantnagar","size":"30*40 plots","price":"1600₹ per sqft","legal":"Na layout","direction":"All","additional":null,"landmark":"Honnihal airport road","date":null,"type_norm":"Plot","price_val":1600,"price_unit":"per_sqft","area_norm":"Pantnagar"},{"sn":"817","type":"Flat","area":"parvati nagar","size":"30*40","price":"1.40Cr","legal":"NA CTS","direction":"South","additional":"g+2 gf parking & office FF 1bhk SF 2 master bedrooms","landmark":"near bus stop","date":"2026-04-11 00:00:00","type_norm":"Flat","price_val":14000000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"818","type":"bunglow","area":"parvati nagar","size":"30*40","price":"1.40cr","legal":"na cts","direction":"south","additional":"g+2 3bhk with parking at ground floor and office 10 years old","landmark":"near jain basti","date":"2026-05-13 00:00:00","type_norm":"Bungalow","price_val":14000000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"819","type":"Plot","area":"Parvati nagar","size":"4240sqft","price":"1.8cr","legal":"na cts","direction":"East","additional":null,"landmark":"Near opp sky city","date":"2026-05-16 00:00:00","type_norm":"Plot","price_val":18000000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"820","type":"Plot","area":"Parvati nagar","size":"45*60","price":"1cr","legal":"na","direction":"south","additional":null,"landmark":"near prakash home industries","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":10000000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"821","type":"plot","area":"parvati nagar","size":"20*40 and 30*40 and 40*40","price":"2500₹ per sqft","legal":"All","direction":null,"additional":null,"landmark":"jaitanmal","date":"2026-05-13 00:00:00","type_norm":"Plot","price_val":2500,"price_unit":"per_sqft","area_norm":"Parvati Nagar"},{"sn":"822","type":"Flat","area":"parvati nagar","size":"625sqft","price":"25L","legal":"2bhk","direction":null,"additional":"newly built","landmark":"near sankalp bhoomi resort","date":"2026-04-20 00:00:00","type_norm":"Flat","price_val":2500000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"823","type":"plot","area":"parvati nagar","size":"30*40","price":"25L","legal":"b khata","direction":"east","additional":null,"landmark":"JP foundry","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":2500000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"824","type":"Plot","area":"Parvati nagar","size":"30*40 (1307.5 sqft)","price":"26 lakhs","legal":null,"direction":null,"additional":null,"landmark":"near sankalp bhoomi resort","date":"pending","type_norm":"Plot","price_val":2600000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"825","type":"Plot","area":"Parvati nagar","size":"30*40","price":"42L","legal":"north","direction":"b khata subregister","additional":null,"landmark":"near basti","date":"2026-04-28 00:00:00","type_norm":"Plot","price_val":4200000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"826","type":"Bunglow","area":"Parvati nagar","size":"30*40","price":"70L","legal":"b khata subregister","direction":"south plot","additional":"2bhk+2bhk 8 years old","landmark":"vishwarkarma society","date":"2026-05-11 00:00:00","type_norm":"Bungalow","price_val":7000000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"827","type":"Plot","area":"Parvati nagar","size":"40*60","price":"85 lakhs","legal":"NA CTS","direction":"North west corner","additional":null,"landmark":"near sky city homes","date":"2026-04-20 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"828","type":"Plot","area":"Parvati Nagar","size":"43*63","price":"1.10cr","legal":"Na cts","direction":"East","additional":null,"landmark":"Near postal colony","date":"pending","type_norm":"Plot","price_val":11000000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"829","type":"Plot","area":"Parvati Nagar","size":"40*65","price":"1.1cr","legal":"Na","direction":"South","additional":null,"landmark":"Prakash Home Industries","date":"4th april","type_norm":"Plot","price_val":11000000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"830","type":"Plot","area":"Parvati Nagar","size":"62x100","price":"40L per","legal":"Na layout cts","direction":"West","additional":null,"landmark":"near jain basti","date":null,"type_norm":"Plot","price_val":4000000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"831","type":"Plot","area":"Parvati Nagar","size":"30*50","price":"50L","legal":"Na cts buda","direction":"East","additional":"Plot with building permission and borewell, Rcc gutter drainage and garden facing plot with 40 feet tar Road","landmark":"Near Sankalp bhoomi resort","date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"832","type":"Plot","area":"Parvati Nagar","size":"55*46","price":"60L total","legal":"B khata subregister","direction":"South","additional":null,"landmark":"Near Parvati nagar bus stop","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"833","type":"Plot","area":"Parvati Nagar","size":"2360sqft","price":"62L.","legal":null,"direction":null,"additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":6200000,"price_unit":"total","area_norm":"Parvati Nagar"},{"sn":"834","type":"Commercial","area":"Patil galli","size":"15*50","price":"2.5cr","legal":null,"direction":"West","additional":"Commercial 3 floors","landmark":"Near Shani mandir","date":"2026-04-20 00:00:00","type_norm":"Commercial","price_val":25000000,"price_unit":"total","area_norm":"Patil Galli"},{"sn":"835","type":"Plot","area":"Piranwadi","size":"22*42.5","price":"1700 sqft","legal":"pattan panchayat","direction":null,"additional":"4 plots avalibale","landmark":null,"date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":1700,"price_unit":"total","area_norm":"Piranwadi"},{"sn":"836","type":"Plot","area":"Piranwadi","size":"26.5x82","price":"2173sqft","legal":"Computer utara","direction":"35 lakh","additional":"East","landmark":"Siddeshwar galli near shivaj maharaj","date":null,"type_norm":"Plot","price_val":2173,"price_unit":"total","area_norm":"Piranwadi"},{"sn":"837","type":"bunglow","area":"piranwadi","size":"18.5*34","price":"40L","legal":"computer utara","direction":"west","additional":"2bhk ground floor hall kichen FF 2 bedrooms","landmark":null,"date":"2026-04-11 00:00:00","type_norm":"Bungalow","price_val":4000000,"price_unit":"total","area_norm":"Piranwadi"},{"sn":"838","type":"Bunglow","area":"Piranwadi","size":"1 gunta","price":"50 lakhs","legal":"Bond","direction":"West","additional":null,"landmark":"Near vegetable market","date":"2026-04-20 00:00:00","type_norm":"Bungalow","price_val":5000000,"price_unit":"total","area_norm":"Piranwadi"},{"sn":"839","type":"Plot","area":"Piranwadi","size":"25*40","price":"13L per gunta","legal":"Computer utara","direction":"East and west available","additional":null,"landmark":"Behind jain college MBA","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":1300000,"price_unit":"per_gunta","area_norm":"Piranwadi"},{"sn":"840","type":"Plot","area":"Ramathreeth nagar","size":"50*80","price":"2.70 cr.","legal":"Buda plot","direction":"West","additional":null,"landmark":null,"date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":27000000,"price_unit":"total","area_norm":"Ramathreeth Nagar"},{"sn":"841","type":"Bunglow","area":"Ramteerath","size":"40*60","price":"2cr","legal":"NA CTS","direction":"west","additional":"3BHK NEW","landmark":"uday school","date":"2026-04-24 00:00:00","type_norm":"Bungalow","price_val":20000000,"price_unit":"total","area_norm":"Ramteerath"},{"sn":"842","type":"bunglow","area":"ramteerth nagar","size":"30*40","price":"1.10cr","legal":"na cts buda","direction":"east","additional":"2bhk+2bhk 20 years old","landmark":"near udoshi hospital","date":"2026-04-13 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"843","type":"plot","area":"ramteerth nagar","size":"40*60","price":"1.20cr","legal":"na cts buda","direction":"south","additional":null,"landmark":"near ganesh circle","date":"2026-04-13 00:00:00","type_norm":"Plot","price_val":12000000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"844","type":"Bunglow","area":"Ramteerth nagar","size":"30*40","price":"1.25cr","legal":"Na cts","direction":"North west corner","additional":"Duplex 3bhk, possestion in September 2026","landmark":null,"date":"2026-05-05 00:00:00","type_norm":"Bungalow","price_val":12500000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"845","type":"Plot with construction","area":"Ramteerth nagar","size":"32*40","price":"1.30cr","legal":"na cts buda","direction":"north west","additional":null,"landmark":"near kle ground","date":"2026-04-12 00:00:00","type_norm":"Plot","price_val":13000000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"846","type":"Bunglow","area":"Ramteerth nagar","size":"40*60","price":"1.75cr","legal":"na cts buda","direction":null,"additional":"8 years single floor 2bhk 40 feet roadfd","landmark":"near ganesh circle","date":"2026-04-13 00:00:00","type_norm":"Bungalow","price_val":17500000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"847","type":"Bunglow","area":"Ramteerth nagar","size":"40*60","price":"1.85cr","legal":"na cts","direction":"west","additional":"single floor 2bhk 8 years old","landmark":"near by uday shcool","date":"2026-05-16 00:00:00","type_norm":"Bungalow","price_val":18500000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"848","type":"Plot","area":"ramteerth nagar","size":"50*80","price":"2.40cr","legal":"na cts buda","direction":"east","additional":"2 plots available","landmark":"near yalamma devi temple","date":"2026-04-20 00:00:00","type_norm":"Plot","price_val":24000000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"849","type":"Layout","area":"Ramteerth nagar","size":"30*40","price":"3000 per sqft","legal":"na layout kjp cts","direction":null,"additional":null,"landmark":"behind shivteerth apartment","date":"2026-04-12 00:00:00","type_norm":"Layout","price_val":3000,"price_unit":"per_sqft","area_norm":"Ramteerth Nagar"},{"sn":"850","type":"plot","area":"Ramteerth nagar","size":"20*30","price":"38L","legal":"na cts buda kjp","direction":"west","additional":null,"landmark":null,"date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":3800000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"851","type":"Bunglow","area":"Ramteerth nagar","size":"20*30","price":"48L","legal":"na cts buda","direction":"east","additional":"10 years old 2bhk","landmark":"NEAR UDAY SCHOOL","date":"2026-04-09 00:00:00","type_norm":"Bungalow","price_val":4800000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"852","type":"plot","area":"ramteerth nagar","size":"1277sqft","price":"55L","legal":"Na cts","direction":"east","additional":null,"landmark":"near by fortune colony","date":"2026-05-08 00:00:00","type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"853","type":"plot","area":"ramteerth nagar","size":"1277sqft","price":"55L","legal":"Na cts","direction":"east","additional":null,"landmark":"near by fortune colony","date":"2026-05-08 00:00:00","type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"854","type":"plot","area":"ramteerth nagar","size":"1277sqft","price":"55L","legal":"Na cts","direction":"east","additional":null,"landmark":"near by fortune colony","date":"2026-05-08 00:00:00","type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"855","type":"plot","area":"ramteerth nagar","size":"1277sqft","price":"65L","legal":"na cts","direction":"east","additional":null,"landmark":"fortune colony","date":"2026-04-18 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"856","type":"Bunglow","area":"Ramteerth nagar","size":"20*30","price":"68L","legal":"Buda plot na","direction":"South plot east door","additional":"Ground 2bhk first 2bhk, terrace is covered, ground 9 years old first floor 1 year old 15k current rent s","landmark":"Near KSRTC depo","date":"pending","type_norm":"Bungalow","price_val":6800000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"857","type":"plot","area":"ramteerth nagar","size":"30*40","price":"70L","legal":"na cts","direction":"west","additional":null,"landmark":null,"date":"2026-05-12 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"858","type":"Plot","area":"ramteerth nagar","size":"32*40","price":"75L","legal":"na cts","direction":"north west corner","additional":null,"landmark":"near new kle ground","date":"2026-05-16 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"859","type":"bunglow","area":"Ramteerth nagar","size":"30*40","price":"85L","legal":"Na KJP buda","direction":null,"additional":"1 floor 3bhk","landmark":"near by uday school back side","date":"2026-05-03 00:00:00","type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"860","type":"Plot with construction","area":"Ramteerth nagar","size":null,"price":null,"legal":null,"direction":null,"additional":null,"landmark":null,"date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Ramteerth Nagar"},{"sn":"861","type":"plot","area":"Ramteerth Nagar","size":"37*60","price":"1.10cr","legal":"Na CTS","direction":"South","additional":null,"landmark":"Near little scholar school","date":"2026-04-24 00:00:00","type_norm":"Plot","price_val":11000000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"862","type":"Plot","area":"Ramteerth Nagar","size":"2300sqft","price":"1.20cr","legal":"Na CTS","direction":"Nortg east corner","additional":null,"landmark":"Behind depo","date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":12000000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"863","type":"Plot with construction","area":"Ramteerth Nagar","size":"32*40","price":"1.25cr","legal":"Na cts","direction":"North west corner","additional":"Duplex","landmark":"Behind uday school","date":null,"type_norm":"Plot","price_val":12500000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"864","type":"Bunglow","area":"Ramteerth Nagar","size":"30*40","price":"1.3cr","legal":"Na CTS buda","direction":"East","additional":"5bhk 1600sqft, 2bhk+3bhk ground floor 20years old and first floor 9 years 21k current rent ongoing","landmark":"Opp harsha hotel","date":"2026-05-16 00:00:00","type_norm":"Bungalow","price_val":13000000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"865","type":"Bunglow","area":"Ramteerth Nagar","size":"30*40","price":"1.40cr","legal":"Na CTS kjp. Buda plot","direction":"East","additional":"G+2 bhk 3 floor ground floor 1bhk, first floor 2bhk, 2nd floor 2bhk new building. Fully furnished","landmark":"Near ganesh circle","date":"2026-05-03 00:00:00","type_norm":"Bungalow","price_val":14000000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"866","type":"Bunglow","area":"Ramteerth Nagar","size":"30*40","price":"1.40cr","legal":"Na CTS kjp. Buda plot","direction":"North","additional":"Duplex 3bhk new possestion in December 2026","landmark":"Near ganesh circle","date":"5/18/2026","type_norm":"Bungalow","price_val":14000000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"867","type":"Bunglow","area":"Ramteerth Nagar","size":"40*60","price":"2.15cr","legal":"Na CTS","direction":"North","additional":"7 years 3bhk","landmark":"Near uday school","date":"2026-04-13 00:00:00","type_norm":"Bungalow","price_val":21500000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"868","type":"Plot","area":"Ramteerth Nagar","size":"50*80","price":"2.1cr","legal":"Na CTS","direction":"West","additional":null,"landmark":"On Double road","date":null,"type_norm":"Plot","price_val":21000000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"869","type":"Plot","area":"Ramteerth Nagar","size":"50*80","price":"2.35cr","legal":"Na CTS buda","direction":"West","additional":null,"landmark":"Before shivalaya","date":"2026-04-28 00:00:00","type_norm":"Plot","price_val":23500000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"870","type":"Bunglow","area":"Ramteerth Nagar","size":"20*30","price":"38L","legal":"Na layout cts buda","direction":"South plot","additional":"East door single floor 1bhk","landmark":"Behind depo","date":"2026-04-29 00:00:00","type_norm":"Bungalow","price_val":3800000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"871","type":"Jv","area":"Ramteerth Nagar","size":"100*80","price":"50/50","legal":"Na CTS buda","direction":"West","additional":null,"landmark":"Before shivalaya","date":"2026-04-28 00:00:00","type_norm":"Jv","price_val":50,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"872","type":"Bunglow","area":"Ramteerth Nagar","size":"20*30","price":"65L","legal":"Na layout","direction":"North","additional":"12 years , Duplex 1bhk+1bhk external stairs rent system, 15k fully furnished","landmark":"Near cricket stadium Jain temple","date":"2026-05-16 00:00:00","type_norm":"Bungalow","price_val":6500000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"873","type":"Bunglow","area":"Ramteerth Nagar","size":"30*40","price":"90L","legal":"na cts buda","direction":"South","additional":"18 years old 4bhk duplex","landmark":"near uday school","date":"2026-05-03 00:00:00","type_norm":"Bungalow","price_val":9000000,"price_unit":"total","area_norm":"Ramteerth Nagar"},{"sn":"874","type":"Plot","area":"Ramteerth Nagar","size":"43*50","price":null,"legal":"Na CTS","direction":"South East corner","additional":null,"landmark":"Shruti park","date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Ramteerth Nagar"},{"sn":"875","type":"Plot","area":"Ramtirth nagar","size":"37*60","price":"1.05 cr.","legal":null,"direction":"South","additional":null,"landmark":null,"date":"2026-04-24 00:00:00","type_norm":"Plot","price_val":10500000,"price_unit":"total","area_norm":"Ramtirth Nagar"},{"sn":"876","type":"Plot","area":"Ramtirth nagar","size":"2000 sqft","price":"1.40 cr.","legal":"buda plot","direction":null,"additional":"corner plot","landmark":"Ganesh Circle","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":14000000,"price_unit":"total","area_norm":"Ramtirth Nagar"},{"sn":"877","type":"Commercial","area":"Ravivarpeth","size":"20x80","price":"1.80cr","legal":"cts","direction":"East","additional":null,"landmark":"near mense galli","date":"2026-05-16 00:00:00","type_norm":"Commercial","price_val":18000000,"price_unit":"total","area_norm":"Ravivarpeth"},{"sn":"878","type":"Commercial","area":"Raviwar peth","size":"540 sqft","price":"38L","legal":"cts","direction":"east","additional":null,"landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Commercial","price_val":3800000,"price_unit":"total","area_norm":"Raviwar Peth"},{"sn":"879","type":"Block commercial","area":"Rc Nagar","size":"Ground floor","price":"10,000 per sqft","legal":null,"direction":null,"additional":"Rc Nagar hp office road ground floor","landmark":null,"date":"pending","type_norm":"Commercial","price_val":10000,"price_unit":"per_sqft","area_norm":"Rc Nagar"},{"sn":"880","type":"Block Commercial","area":"RPD","size":"912sqft commercial block","price":"35 Lakhs each","legal":null,"direction":"415sqft 2 blocks","additional":"In Ashray empire","landmark":"Near rpd circle","date":"pending","type_norm":"Commercial","price_val":3500000,"price_unit":"total","area_norm":"Rpd"},{"sn":"881","type":"Flat","area":"Rpd","size":"1106sqft","price":"35L","legal":null,"direction":null,"additional":"16 years old 5 and 6th 2 flats available 2bhk","landmark":"Corner building","date":null,"type_norm":"Flat","price_val":3500000,"price_unit":"total","area_norm":"Rpd"},{"sn":"882","type":"Commercial","area":"RPD","size":"1000 sqft","price":"50 lakhs","legal":"NA Layout CTS","direction":null,"additional":"3 rd floor","landmark":"Near Reliance","date":"2026-11-22 00:00:00","type_norm":"Commercial","price_val":5000000,"price_unit":"total","area_norm":"Rpd"},{"sn":"883","type":"BLOCK COMMERCIAL","area":"RPD","size":"1000SQSFT","price":null,"legal":null,"direction":null,"additional":null,"landmark":null,"date":"2026-05-06 00:00:00","type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Rpd"},{"sn":"884","type":"Block Commercial","area":"Rpd","size":"2650sqft","price":"2.1cr","legal":"2nd and 3rd","direction":null,"additional":null,"landmark":"Above deepak salon","date":null,"type_norm":"Commercial","price_val":21000000,"price_unit":"total","area_norm":"Rpd"},{"sn":"885","type":"Plot","area":"Rukmini nagar","size":"30*49","price":"20L","legal":"na b khata sub register","direction":"east and west available","additional":null,"landmark":null,"date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":2000000,"price_unit":"total","area_norm":"Rukmini Nagar"},{"sn":"886","type":"bunglow","area":"rukmini nagar","size":"725sqft","price":"27L","legal":"goverment scheme","direction":null,"additional":"1bhk+1bhk 9 years old loan available","landmark":null,"date":"pending","type_norm":"Bungalow","price_val":2700000,"price_unit":"total","area_norm":"Rukmini Nagar"},{"sn":"887","type":"Plot","area":"Rukmini nagar","size":"5445sqft","price":"2cr","legal":"Na layout","direction":"North","additional":null,"landmark":"near by slum area back side","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":20000000,"price_unit":"total","area_norm":"Rukmini Nagar"},{"sn":"888","type":"PLOT","area":"RUKMINI NAGAR","size":"25*55","price":"38L","legal":"B KHATA","direction":"EAST","additional":null,"landmark":"NEAR GADDE LAYOUT","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":3800000,"price_unit":"total","area_norm":"Rukmini Nagar"},{"sn":"889","type":"Plot","area":"Rukmini Nagar","size":"63*86","price":"1.90cr","legal":"Na cts","direction":"North","additional":null,"landmark":"On 40 feet road","date":"pending","type_norm":"Plot","price_val":19000000,"price_unit":"total","area_norm":"Rukmini Nagar"},{"sn":"890","type":"bunglow","area":"Sadashiv nagar","size":"40*60","price":"1.20cr","legal":"na cts","direction":null,"additional":"4bhk 12 years old","landmark":"in ambedkar nagar","date":"2nd april","type_norm":"Bungalow","price_val":12000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"891","type":"bunglow","area":"sadashiv nagar","size":"40*40","price":"1.35cr","legal":null,"direction":"south east","additional":null,"landmark":null,"date":"2026-04-07 00:00:00","type_norm":"Bungalow","price_val":13500000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"892","type":"bunglow","area":"sadashiv nagar","size":"40*60","price":"1.75cr","legal":"na cts","direction":null,"additional":null,"landmark":null,"date":"2026-04-07 00:00:00","type_norm":"Bungalow","price_val":17500000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"893","type":"plot","area":"sadashiv nagar","size":"3650sqft","price":"2.65cr","legal":"na cts","direction":null,"additional":null,"landmark":"on tamanna arcade road sadashiv nagar","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":26500000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"894","type":"plot","area":"sadashiv nagar","size":"4500sqft","price":"2.90cr","legal":null,"direction":null,"additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":29000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"895","type":"Plot","area":"Sadashiv nagar","size":"50*80","price":"3.10cr","legal":null,"direction":"North","additional":"40 feet road","landmark":"Near UR casa","date":null,"type_norm":"Plot","price_val":31000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"896","type":"plot","area":"sadashiv nagar","size":"50*81","price":"3.20cr","legal":"na cts","direction":"north","additional":null,"landmark":"near ambedkar bhavan","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":32000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"897","type":"plot","area":"sadashiv nagar","size":"50x80","price":"3.20cr","legal":"na layout","direction":"south","additional":"3cr non negotiable full white","landmark":"near katti apartment","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":32000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"898","type":"plot","area":"sadashiv nagar","size":"50*80","price":"3.20cr","legal":"na cts buda","direction":"north","additional":null,"landmark":"near katti apartment","date":"2026-05-15 00:00:00","type_norm":"Plot","price_val":32000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"899","type":"bunglow","area":"sadashiv nagar","size":"4510sqft","price":"3.5cr","legal":null,"direction":"north east corner","additional":null,"landmark":null,"date":"4th april","type_norm":"Bungalow","price_val":35000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"900","type":"Flat","area":"Sadashiv Nagar","size":"850sqft","price":"36 lakhs","legal":null,"direction":"East","additional":"2 BHK, 850 sqft (resell)","landmark":"Near Jyoti pan shop","date":"pending","type_norm":"Flat","price_val":3600000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"901","type":"Flat","area":"Sadashiv nagar","size":"2bhk","price":"4000 per sqft","legal":null,"direction":"east facing","additional":"1200 sqft ( 3 flat available 1 st & 5 th floor)","landmark":"euro castal side","date":"pending","type_norm":"Flat","price_val":4000,"price_unit":"per_sqft","area_norm":"Sadashiv Nagar"},{"sn":"902","type":"Flat","area":"Sadashiv Nagar","size":"1200sqft 1300 Sqft","price":"4000per Sqft","legal":null,"direction":null,"additional":"2 BHK spacious hall kitchen 2 bedrooms balcony lift solar backup car parking power backup","landmark":"UR CASA opposite","date":null,"type_norm":"Flat","price_val":4000,"price_unit":"per_sqft","area_norm":"Sadashiv Nagar"},{"sn":"903","type":"Flat","area":"Sadashiv Nagar","size":"1500sqft","price":"4200sqft","legal":null,"direction":null,"additional":"3 BHK hall 2 bedroom with 2 master bedroom guest room kitchen dining area","landmark":"4th cross","date":null,"type_norm":"Flat","price_val":4200,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"904","type":"flat","area":"sadashiv nagar","size":"1080sqft","price":"43L","legal":null,"direction":null,"additional":"1st floor 2bhk 4 years old","landmark":null,"date":"2026-05-15 00:00:00","type_norm":"Flat","price_val":4300000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"905","type":"Flat","area":"Sadashiv Nagar","size":"900sqft","price":"45 lakhs","legal":null,"direction":null,"additional":"2 BHK, 900 sqft (resell)","landmark":"Near Jyoti pan shop","date":"pending","type_norm":"Flat","price_val":4500000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"906","type":"Flat","area":"Sadashiv Nagar","size":"2bhk ,3bhk","price":"4500 per sqft","legal":null,"direction":null,"additional":"3 flat oer floor 2 bhk 1000 sqft 55 lakh, 3bhk 1300 sqft 65 lakh","landmark":"jadhav nagar, maruti temple front side","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Sadashiv Nagar"},{"sn":"907","type":"Flat","area":"Sadashiv Nagar","size":"2bhk, 3bhk","price":"4500 per sqft","legal":null,"direction":"South plot","additional":"3 flat per floor 935 sqft ,1345 sqft ,1465 sqft","landmark":"Sadashiv Nagar katti bldg back side","date":"2026-05-11 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Sadashiv Nagar"},{"sn":"908","type":"Flat","area":"Sadashiv nagar","size":"3bhk","price":"4500 per sqft","legal":null,"direction":null,"additional":"3bhk, 3rd floor 1345sqft and 4th floor 1465sqft","landmark":"near ambedkar bhavan","date":null,"type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Sadashiv Nagar"},{"sn":"909","type":"Flat","area":"Sadashiv Nagar","size":"1345sqft 1465sqft","price":"4500per sqft negotiable","legal":null,"direction":null,"additional":"2 BHK 3 BHK special living area kitchen hall master bedroom car parking solar lift backup spaces balcony","landmark":"Near Ambedkar Bhavan","date":null,"type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Sadashiv Nagar"},{"sn":"910","type":"Bunglow","area":"sadashiv nagar","size":"50*80","price":"5.5cr","legal":"na cts","direction":"north","additional":"7 years old 3bhk","landmark":"near ambedkar bhavan","date":"2026-04-30 00:00:00","type_norm":"Bungalow","price_val":55000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"911","type":"Flat","area":"Sadashiv nagar","size":"1080 Sqft","price":"50 lakhs","legal":null,"direction":"West","additional":"2 BHK, 5 yr's old, 3 rd floor","landmark":"Above Med plus","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":5000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"912","type":"Flat","area":"Sadashiv Nagar","size":"1100.0sqft","price":"50L","legal":"NA layout","direction":null,"additional":"2 BHK apartment 1 spacious hall 2 bedroom 2 bathroom","landmark":"St.xaviers High School","date":"pending","type_norm":"Flat","price_val":5000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"913","type":"Flat","area":"Sadashiv Nagar","size":"1046sqft","price":"51L","legal":null,"direction":null,"additional":"first floor available 2 BHK 2 master Bedroom kitchen hall lift CC cameras CCTV camera car parking","landmark":"Ambedkar Bhavan","date":null,"type_norm":"Flat","price_val":5100000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"914","type":"Flat","area":"Sadashiv nagar","size":"1080 sqft","price":"53 lakhs","legal":null,"direction":"East","additional":"3 BHK ,1.5 yr's, semi frunished, 3 rd floor","landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":5300000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"915","type":"Flat","area":"Sadashiv nagar","size":"1100 sqft","price":"53 lakhs","legal":null,"direction":"East","additional":"2 BHK 3rd floor","landmark":"near last bus stop","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":5300000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"916","type":"Flat","area":"Sadashiv nagar","size":"1000 sqft","price":"55 lakhs","legal":null,"direction":"East","additional":"2 BHK, 3 yr's old, fully furnished","landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":5500000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"917","type":"Flat","area":"Sadashiv nagar","size":null,"price":"55 lakhs","legal":null,"direction":"East","additional":"2 BHK , 4 flat per floor","landmark":"Ambedkar bhavan","date":"pending","type_norm":"Flat","price_val":5500000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"918","type":"FLAT","area":"SADASHIV NAGAR","size":"1100SQFT","price":"55L","legal":null,"direction":null,"additional":"UNDER CONSTRUCTION POSSESION IN OCTOBER","landmark":"NEAR LAST BUS STOP","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":5500000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"919","type":"flat","area":"sadashiv nagar","size":"1080sqft","price":"55L","legal":null,"direction":null,"additional":"3rd floor 3bhk 2 years old","landmark":"near by joti pan shop","date":"2026-05-15 00:00:00","type_norm":"Flat","price_val":5500000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"920","type":"Flat","area":"Sadashiv nagar","size":"1200 sqft","price":"59 lakhs","legal":null,"direction":"West","additional":"2 BHK ,semi furnished, car parking","landmark":"6th cross","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":5900000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"921","type":"Commercial","area":"Sadashiv nagar","size":"52*92","price":"6.5cr","legal":"na layout cts","direction":"south","additional":null,"landmark":"near laxmi park","date":"24 Aapril","type_norm":"Commercial","price_val":65000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"922","type":"Flat","area":"Sadashiv nagar","size":"1490 sqft","price":"68L","legal":null,"direction":"West","additional":"3 BHK , 4 th floor, semi furnished, car parking","landmark":"6th cross","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":6800000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"923","type":"Flat","area":"Sadashiv nagar","size":"1418 sqft","price":"68L lakhs","legal":null,"direction":"East","additional":"3 rd floor","landmark":"6th cross","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":6800000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"924","type":"bunglow","area":"Sadashiv nagar","size":"50*80","price":"6cr","legal":"na cts","direction":"south","additional":"100 feet road touch 4bhk duplex 8 years old","landmark":"ganesh chowk","date":"2026-04-30 00:00:00","type_norm":"Bungalow","price_val":60000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"925","type":"plot","area":"sadashiv nagar","size":"20*60","price":"70L","legal":"na cts","direction":"east","additional":null,"landmark":"near green apple saloon","date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"926","type":"Flat","area":"Sadashiv nagar","size":"1454 sqft","price":"72 lakhs","legal":null,"direction":"North","additional":"3 BHK , 2 nd floor, semi furnished, car parking","landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":7200000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"927","type":"Flat","area":"Sadashiv nagar","size":"1418 sqft","price":"78 lakhs","legal":null,"direction":"East","additional":"Penthouse","landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":7800000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"928","type":"near last bus stop","area":"Sadashiv nagar","size":"35*35 (1225 sqft)","price":"80L","legal":"na cts","direction":"South","additional":null,"landmark":"near last bus stop","date":"2026-04-17 00:00:00","type_norm":"Near Last Bus Stop","price_val":8000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"929","type":"Plot","area":"sadashiv nagar","size":"100*200","price":"85L per Gunta","legal":"NA CTS","direction":null,"additional":null,"landmark":"Reddy bhavan opposite","date":"2026-04-04 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"per_gunta","area_norm":"Sadashiv Nagar"},{"sn":"930","type":"Plot","area":"sadashiv nagar","size":"100*200","price":"85per Gunta","legal":null,"direction":null,"additional":null,"landmark":null,"date":"2026-05-15 00:00:00","type_norm":"Plot","price_val":85,"price_unit":"per_gunta","area_norm":"Sadashiv Nagar"},{"sn":"931","type":"Flat","area":"Sadashiv Nagar","size":"1650 Sqft","price":null,"legal":null,"direction":null,"additional":"Built up 1450 Sqft, Carpet Area 1350, Furnished 4600 per sqft. Non furnished 4300 per sqft","landmark":null,"date":"pending","type_norm":"Flat","price_val":null,"price_unit":null,"area_norm":"Sadashiv Nagar"},{"sn":"932","type":"Flat","area":"Sadashiv nagar","size":null,"price":null,"legal":null,"direction":null,"additional":"3rd floor 12 years","landmark":"near arbista cafe","date":"pending","type_norm":"Flat","price_val":null,"price_unit":null,"area_norm":"Sadashiv Nagar"},{"sn":"933","type":"Flat","area":"Sadashiv Nagar","size":"2-3bhk","price":"₹4500 per sqft","legal":null,"direction":null,"additional":"2bhk 1200 sqft, 3bhk 1500sqft.","landmark":"Near cheezato Pizza","date":null,"type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Sadashiv Nagar"},{"sn":"934","type":"Flat","area":"Sadashiv Nagar","size":"2300 sqft","price":"1.10cr","legal":null,"direction":null,"additional":"Ground floor located fully furnished","landmark":"Near UR casa","date":"2026-03-29 00:00:00","type_norm":"Flat","price_val":11000000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"935","type":"Flat","area":"Sadashiv Nagar","size":"3100.0 Sqft","price":"1.85cr","legal":"NA layout","direction":null,"additional":"3 BHK 3 bedrooms faces hall monthly 5 000 maintenance charge","landmark":null,"date":null,"type_norm":"Flat","price_val":18500000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"936","type":"Plot","area":"Sadashiv Nagar","size":"45*100","price":"2.25cr","legal":"Na layout","direction":"East","additional":"Hostel of 15 rooms, 1.5 lakh rent","landmark":"Behind Sai mandir","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":22500000,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"937","type":"Flat","area":"Sadashiv Nagar","size":"1200sqft","price":"4200sqft","legal":null,"direction":null,"additional":"2BHK 3rd floor available one bedroom with 1 master bedroom kitchen dining hall with utility lift solar parking","landmark":"4th cross","date":null,"type_norm":"Flat","price_val":4200,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"938","type":"Plot","area":"Sadashiv Nagar","size":"35*125","price":"48 per gunta","legal":"Na layout","direction":"South","additional":null,"landmark":"Behind Sai mandir","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":48,"price_unit":"per_gunta","area_norm":"Sadashiv Nagar"},{"sn":"939","type":"Plot","area":"Sadashiv Nagar","size":"70*125","price":"48 per gunta","legal":"Na layout","direction":"South","additional":null,"landmark":"Behind Sai mandir","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":48,"price_unit":"per_gunta","area_norm":"Sadashiv Nagar"},{"sn":"940","type":"Plot","area":"Sadashiv Nagar","size":"2.40cr","price":"50*70","legal":"Na layout cts","direction":"North east","additional":null,"landmark":"Near katti apartment","date":"2026-04-29 00:00:00","type_norm":"Plot","price_val":50,"price_unit":"total","area_norm":"Sadashiv Nagar"},{"sn":"941","type":"Plot","area":"SadashivNagar","size":"53*74","price":"5cr","legal":"Na CTS","direction":"North east","additional":"On main road","landmark":null,"date":"pending","type_norm":"Plot","price_val":50000000,"price_unit":"total","area_norm":"Sadashivnagar"},{"sn":"942","type":"Bunglow","area":"Sahyadri colony","size":"30*50","price":"1.05cr","legal":"na cts","direction":"north","additional":"duplex 2bhk+2bhk 20 years old","landmark":"near sai mandir","date":"2026-05-02 00:00:00","type_norm":"Bungalow","price_val":10500000,"price_unit":"total","area_norm":"Sahyadri Colony"},{"sn":"943","type":"Plot","area":"Sahyadri nagar","size":"40*60","price":"1.05 cr.","legal":"NA Buda Layout","direction":"North","additional":null,"landmark":null,"date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":10500000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"944","type":"Bunglow","area":"sahyadri nagar","size":"30*40","price":"1.10cr","legal":"na ctskjp buda","direction":"north","additional":"2bhk+2bhk 18k current rent 4 years old","landmark":null,"date":"2026-03-21 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"945","type":"bunglow","area":"Sahyadri nagar","size":"30*40","price":"1.10cr","legal":"na cts buda","direction":"north","additional":"3 year building 3bhk duplex","landmark":"near mahabaleshwar temple","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"946","type":"PLOT","area":"Sahyadri nagar","size":"40*60","price":"1.15CR","legal":"Na CTS buda","direction":"EAST","additional":null,"landmark":"NEAR NILGEERI TREES","date":"2026-05-01 00:00:00","type_norm":"Plot","price_val":11500000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"947","type":"Plot","area":"Sahyadri nagar","size":"40*60","price":"1.25cr","legal":"Na cts boda","direction":"north","additional":null,"landmark":null,"date":"2026-04-28 00:00:00","type_norm":"Plot","price_val":12500000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"948","type":"Plot","area":"Sahyadri nagar","size":"60*40","price":"1.25cr","legal":"Na CTS buda","direction":"East","additional":null,"landmark":"Near entrance","date":"2026-04-28 00:00:00","type_norm":"Plot","price_val":12500000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"949","type":"Bunglow","area":"Sahyadri nagar","size":"40*60","price":"1.25cr","legal":"Na CTS buda","direction":"North","additional":"2bhk home single floor","landmark":"Mahabaleshwar temple","date":"2026-05-01 00:00:00","type_norm":"Bungalow","price_val":12500000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"950","type":"bunglow","area":"sahyadri nagar","size":"30*40","price":"1.50cr","legal":"na cts buda","direction":"north","additional":"triplex 2bhk with stilt car parking","landmark":"near entrance","date":"2026-04-29 00:00:00","type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"951","type":"Bunglow","area":"sahyadri nagar","size":"30*40","price":"1.50cr","legal":"na cts buda","direction":"north west","additional":"g+2 under constrcution lavish semi furnished","landmark":null,"date":"2026-05-11 00:00:00","type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"952","type":"bunglow","area":"sahyadri nagar","size":"30*40","price":"1cr","legal":"Na cts","direction":"east","additional":null,"landmark":"Near by sayadri nagar KAB","date":"2026-04-21 00:00:00","type_norm":"Bungalow","price_val":10000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"953","type":"Bunglow","area":"sahyadri nagar","size":"40*60","price":"2.10cr","legal":"Na cts buda kjp","direction":null,"additional":"duplex G+2 1bhk+2bhk+2bhk","landmark":"mahabaleshwar mandir","date":"2026-04-16 00:00:00","type_norm":"Bungalow","price_val":21000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"954","type":"plot","area":"sahyadri nagar","size":"50*80","price":"2.30cr","legal":"na layout buda","direction":"west","additional":null,"landmark":"near water tank","date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":23000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"955","type":"Plot with construction","area":"Sahyadri nagar","size":"60*40 g+1","price":"2.4cr","legal":"Na CTS buda","direction":"north","additional":null,"landmark":"water tank","date":"2026-04-16 00:00:00","type_norm":"Plot","price_val":24000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"956","type":"Bunglow","area":"Sahyadri Nagar","size":"20*30","price":"42 lakhs","legal":"Buda","direction":"East","additional":"8 yr's old","landmark":"nare last stop","date":"2026-04-09 00:00:00","type_norm":"Bungalow","price_val":4200000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"957","type":"Bunglow","area":"Sahyadri nagar","size":"20*30","price":"42 lakhs","legal":"north","direction":null,"additional":"North facing 8 years old","landmark":"Furnished 3 BHK duplex","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":4200000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"958","type":"Bunglow","area":"Sahyadri nagar","size":"20*30","price":"50 lakhs","legal":"north","direction":null,"additional":"duplex 1bhk+2bhk","landmark":"2 BHK","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":5000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"959","type":"bunglow","area":"sahyadri nagar","size":"20*30","price":"55L","legal":"na cts buda","direction":"east","additional":null,"landmark":"near KLE international school","date":"2026-05-15 00:00:00","type_norm":"Bungalow","price_val":5500000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"960","type":"Bunglow","area":"Sahyadri nagar","size":"20*34","price":"55L","legal":"na cts buda","direction":"East","additional":"duplex 2bhk spacious new construction","landmark":null,"date":"2026-05-15 00:00:00","type_norm":"Bungalow","price_val":5500000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"961","type":"Plot","area":"Sahyadri nagar","size":"30x40","price":"55L","legal":"na cts buda","direction":"east","additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"962","type":"Plot","area":"Sahyadri nagar","size":"30*40","price":"58L","legal":"Na CTS buda","direction":"North","additional":null,"landmark":null,"date":null,"type_norm":"Plot","price_val":5800000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"963","type":"Plot","area":"Sahyadri nagar","size":"1100sqft","price":"60L","legal":"na cts buda","direction":"north","additional":null,"landmark":"mahabaleshwar mandir","date":"2026-03-27 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"964","type":"Plot","area":"Sahyadri nagar","size":"1125sqft","price":"60L","legal":"na cts buda","direction":"north","additional":null,"landmark":"owner","date":"2026-03-27 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"965","type":"Bunglow","area":"Sahyadri nagar","size":"30*40","price":"60L","legal":"Na","direction":null,"additional":"Single floor 2bhk 7 years","landmark":"In police colony","date":"2026-05-15 00:00:00","type_norm":"Bungalow","price_val":6000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"966","type":"plot","area":"sahyadri nagar","size":"30*40","price":"62L","legal":"Na cts buda","direction":null,"additional":null,"landmark":"over head water tank","date":"2026-04-22 00:00:00","type_norm":"Plot","price_val":6200000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"967","type":"Bunglow","area":"Sahyadri nagar","size":"20*30","price":"62L","legal":"Na cts buda","direction":"west","additional":null,"landmark":"new building 2bhk","date":"2026-04-26 00:00:00","type_norm":"Bungalow","price_val":6200000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"968","type":"plot","area":"sahyadri nagar","size":"30*40","price":"65L","legal":"na cts buda","direction":"east","additional":null,"landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"969","type":"Plot","area":"Sahyadri Nagar","size":"40*60","price":"70L","legal":"Na Layout","direction":"North","additional":null,"landmark":"Near Tower","date":"2026-05-09 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"970","type":"Bunglow","area":"Sahyadri nagar","size":"30*40","price":"72L","legal":"Na cts buda","direction":"East","additional":"7 years old single floor 2bhk","landmark":null,"date":"2026-05-05 00:00:00","type_norm":"Bungalow","price_val":7200000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"971","type":"bunglow","area":"Sahyadri nagar","size":"30x40","price":"80L","legal":"na cts buda","direction":"north","additional":"2bhk, 8 years old","landmark":"mahabaleshar temple","date":null,"type_norm":"Bungalow","price_val":8000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"972","type":"Bunglow","area":"Sahyadri nagar","size":"30*40","price":"89 lakhs","legal":null,"direction":"East","additional":"Ground floor 1 BHK, 1 st floor2 BHK","landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Bungalow","price_val":8900000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"973","type":"Bunglow","area":"SAHYADRI NAGAR","size":"30*40","price":"95L","legal":"na cts buda","direction":"north","additional":"duplex 3bhk","landmark":"near garden","date":"23rd april","type_norm":"Bungalow","price_val":9500000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"974","type":"plot","area":"sahyadri nagar","size":"70L","price":null,"legal":"na cts","direction":null,"additional":null,"landmark":"near corner plot sarthi colany","date":"confirm on june 15","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Sahyadri Nagar"},{"sn":"975","type":"Plot","area":"Sahyadri Nagar","size":"40*60","price":"1.05cr","legal":"Na CTS buda","direction":"North","additional":null,"landmark":"Near water tank","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":10500000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"976","type":"Bunglow","area":"Sahyadri Nagar","size":"30*40","price":"1.10cr","legal":"Na CTS buda","direction":"North","additional":"Garden facing, Duplex, 3bhk fully furnished 10 years old","landmark":"Near Mahabaleshwar temple","date":"2026-04-12 00:00:00","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"977","type":"Plot","area":"Sahyadri Nagar","size":"40*60","price":"1.15cr","legal":"Na CTS buda","direction":"North","additional":null,"landmark":"Near Mahabaleshwar temple","date":"2026-05-13 00:00:00","type_norm":"Plot","price_val":11500000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"978","type":"Plot","area":"Sahyadri Nagar","size":"2000 sqft","price":"1.1cr","legal":"Na CTS buda","direction":null,"additional":null,"landmark":"Plot not 50","date":null,"type_norm":"Plot","price_val":11000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"979","type":"Bunglow","area":"Sahyadri Nagar","size":"30*40","price":"1cr","legal":"Na CTS buda","direction":"West site door north door","additional":"2bhk+2bhk separate stairs with car parking","landmark":"2 nd bus stop","date":"2026-04-12 00:00:00","type_norm":"Bungalow","price_val":10000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"980","type":"Bunglow","area":"Sahyadri Nagar","size":"40*60","price":"2cr","legal":"Na CTS buda","direction":"South","additional":"15 years 3.5bhk Duplex .","landmark":"Near bus stop","date":"2026-04-13 00:00:00","type_norm":"Bungalow","price_val":20000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"981","type":"Plot","area":"Sahyadri Nagar","size":"40*60","price":"60L","legal":"Na cts private layout","direction":"South","additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"982","type":"Plot","area":"Sahyadri Nagar","size":"1143sqft","price":"60L","legal":"Na CTS buda","direction":"West","additional":null,"landmark":null,"date":null,"type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"983","type":"Bunglow","area":"Sahyadri Nagar","size":"30*40","price":"72L","legal":"Na cts private layout","direction":null,"additional":"single floor 2bhk house","landmark":"near baucite road","date":"2026-05-12 00:00:00","type_norm":"Bungalow","price_val":7200000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"984","type":"Bunglow","area":"Sahyadri Nagar","size":"30*40","price":"75L","legal":"Na cts private layout","direction":null,"additional":"2bhk+2bhk","landmark":"garden facing","date":"2026-03-12 00:00:00","type_norm":"Bungalow","price_val":7500000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"985","type":"Bunglow","area":"Sahyadri Nagar","size":"30*40","price":"90L","legal":"Na CTS buda","direction":"North","additional":"2bhk+2bhk+Hall and bathroom 10years ground floor first floor new","landmark":"Near Mahabaleshwar temple","date":"2026-03-13 00:00:00","type_norm":"Bungalow","price_val":9000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"986","type":"bunglow","area":"Sahyadri Nagar","size":"30*40","price":"90L","legal":"na cts buda","direction":"East","additional":null,"landmark":"near mahalaxmi mandir","date":"2026-04-10 00:00:00","type_norm":"Bungalow","price_val":9000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"987","type":"Bunglow","area":"Sahyadri Nagar","size":"30*40","price":"90L","legal":"Na CTS buda","direction":"South East","additional":"2bhk+2bhk 12 years old","landmark":null,"date":"pending","type_norm":"Bungalow","price_val":9000000,"price_unit":"total","area_norm":"Sahyadri Nagar"},{"sn":"988","type":"plot","area":"sahyadri nagr","size":"40*60","price":"1.30cr","legal":"Na cts boda","direction":"north","additional":null,"landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":13000000,"price_unit":"total","area_norm":"Sahyadri Nagr"},{"sn":"989","type":"Bunglow","area":"Sahydri nagar","size":"20*30","price":"60L","legal":"na cts buda","direction":"south","additional":"duplex 2bhk","landmark":null,"date":"2026-04-09 00:00:00","type_norm":"Bungalow","price_val":6000000,"price_unit":"total","area_norm":"Sahydri Nagar"},{"sn":"990","type":"Block Commercial","area":"Samadevi galli","size":"625sqft","price":"1.3cr","legal":null,"direction":null,"additional":"Ground floor, rent expected 50k.","landmark":"Near samadevi temple","date":"pending","type_norm":"Commercial","price_val":13000000,"price_unit":"total","area_norm":"Samadevi Galli"},{"sn":"991","type":"Commercial","area":"Samadevi Galli","size":"25*125","price":"14 cr.","legal":"NA Layout","direction":"North","additional":"2300 sqft Builtup aera","landmark":null,"date":"2026-05-11 00:00:00","type_norm":"Commercial","price_val":140000000,"price_unit":"total","area_norm":"Samadevi Galli"},{"sn":"992","type":"Plot","area":"samadevi galli","size":"55*60","price":"3.70cr","legal":"na cts","direction":"south west corner","additional":null,"landmark":null,"date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":37000000,"price_unit":"total","area_norm":"Samadevi Galli"},{"sn":"993","type":"Rent","area":"Samadevi galli","size":"2400 sqft per floor","price":null,"legal":null,"direction":"Total 3 floors","additional":"2400sqft per floor Rent per floor: GF ₹2.80L, FF ₹2.30L, 2F ₹1.80L, 3F ₹1.50L.","landmark":"Beside joylukas","date":"7th nov","type_norm":"Rent","price_val":null,"price_unit":null,"area_norm":"Samadevi Galli"},{"sn":"994","type":"plot","area":"samarth nagar","size":"25*30","price":"18L","legal":null,"direction":"north","additional":null,"landmark":"5th cross","date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":1800000,"price_unit":"total","area_norm":"Samarth Nagar"},{"sn":"995","type":"Plot","area":"Samarth Nagar","size":"20*40","price":"2000 per sqft","legal":"Subregister","direction":null,"additional":null,"landmark":null,"date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":2000,"price_unit":"per_sqft","area_norm":"Samarth Nagar"},{"sn":"996","type":"plot","area":"samarth nagar","size":"21.6*60","price":"25L","legal":"Na cts","direction":"east","additional":null,"landmark":"Near by3rd cross","date":"2026-05-04 00:00:00","type_norm":"Plot","price_val":2500000,"price_unit":"total","area_norm":"Samarth Nagar"},{"sn":"997","type":"Plot","area":"Samarth Nagar","size":"30*40","price":"25L","legal":"Bond","direction":"South","additional":"4 plots available","landmark":"3 rd cross","date":"2026-05-13 00:00:00","type_norm":"Plot","price_val":2500000,"price_unit":"total","area_norm":"Samarth Nagar"},{"sn":"998","type":"Plot","area":"Samarth nagar","size":"30*50","price":"27L","legal":"bond with pid","direction":null,"additional":null,"landmark":null,"date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":2700000,"price_unit":"total","area_norm":"Samarth Nagar"},{"sn":"999","type":"Plot","area":"Samarth nagar","size":"30*50","price":"29 lakhs","legal":"bond PID no","direction":"West","additional":null,"landmark":"5 th cross","date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":2900000,"price_unit":"total","area_norm":"Samarth Nagar"},{"sn":"1000","type":"layout","area":"samarth nagar","size":"30*40 available","price":"3000₹ per sqft","legal":"na cts kjp","direction":"east and north available","additional":null,"landmark":"near manickbag showroom","date":"14th april","type_norm":"Layout","price_val":3000,"price_unit":"per_sqft","area_norm":"Samarth Nagar"},{"sn":"1001","type":"plot","area":"samarth nagar","size":"26*54","price":"4500 per sqft","legal":"B khata","direction":"south west","additional":null,"landmark":"near by SC motor","date":"2026-05-09 00:00:00","type_norm":"Plot","price_val":4500,"price_unit":"per_sqft","area_norm":"Samarth Nagar"},{"sn":"1002","type":"plot","area":"samarth nagar","size":"26*54","price":"4500 per sqft","legal":"B khata","direction":"south west","additional":null,"landmark":"near by SC motor","date":"2026-05-09 00:00:00","type_norm":"Plot","price_val":4500,"price_unit":"per_sqft","area_norm":"Samarth Nagar"},{"sn":"1003","type":"bunglow","area":"samarth nagar","size":"1400sqft","price":"52L","legal":null,"direction":null,"additional":"3BHK WITH POP AND RADY TO MOVE, first floor only , only 2 floors","landmark":"NEW 3rd cross","date":"5th april","type_norm":"Bungalow","price_val":5200000,"price_unit":"total","area_norm":"Samarth Nagar"},{"sn":"1004","type":"layout","area":"samarth nagar","size":"30*50 and 25*40","price":null,"legal":"bv khata subregister","direction":null,"additional":null,"landmark":"near rice mill","date":"2026-05-10 00:00:00","type_norm":"Layout","price_val":null,"price_unit":null,"area_norm":"Samarth Nagar"},{"sn":"1005","type":"Layout","area":"Samarth Nagar","size":"30*40 30*50 30*60","price":"2500 per sqft","legal":"7/12 utara separate","direction":"All","additional":"Tar Road, light poles, gutter.","landmark":"Near SC motors, service road touch","date":"2026-05-16 00:00:00","type_norm":"Layout","price_val":2500,"price_unit":"per_sqft","area_norm":"Samarth Nagar"},{"sn":"1006","type":"Bunglow","area":"Samarth Nagar","size":"20*35","price":"30L","legal":"Bond","direction":"West","additional":"12 years, 1bhk","landmark":"4th cross","date":"pending","type_norm":"Bungalow","price_val":3000000,"price_unit":"total","area_norm":"Samarth Nagar"},{"sn":"1007","type":"Plot","area":"Samarth Nagar","size":"25*40 and 30*40","price":"4500₹ per sqft","legal":"na layout","direction":"All facing available","additional":"Near old pb road","landmark":null,"date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":4500,"price_unit":"per_sqft","area_norm":"Samarth Nagar"},{"sn":"1008","type":"Bunglow","area":"Samarth Nagar","size":"20*40","price":"64L","legal":"B khata subregister","direction":"South","additional":"G+2 builtup 2160sqft cc gutter, stilt parking.","landmark":null,"date":"2026-04-07 00:00:00","type_norm":"Bungalow","price_val":6400000,"price_unit":"total","area_norm":"Samarth Nagar"},{"sn":"1009","type":"Bunglow","area":"Sambar road","size":"30/40","price":"85L","legal":"NA CTS","direction":"East. south","additional":"4 BHK duplex water 4 bedroomh hall dining hall 3 bathroom car parking","landmark":"Neelji Bus stop Gokul Nagar shindoli","date":"11 aprilF","type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Sambar Road"},{"sn":"1010","type":"Bunglow","area":"sambara road","size":"27*40","price":"85L","legal":"na cts","direction":"west","additional":"single floor 4bhk","landmark":"nearby shreeram colony","date":null,"type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Sambara Road"},{"sn":"1011","type":"plot","area":"Sambhaji nagar","size":"35*75","price":"62L per gunta","legal":"Na cts layout","direction":"North","additional":null,"landmark":"Near by wellness forever","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":6200000,"price_unit":"per_gunta","area_norm":"Sambhaji Nagar"},{"sn":"1012","type":"plot","area":"Sambhaji nagar","size":"19*40","price":"75L","legal":"Na cts layout","direction":"west","additional":null,"landmark":"near by patson","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Sambhaji Nagar"},{"sn":"1013","type":"Bunglow","area":"Sambra","size":"40*60","price":"1.30cr","legal":"na layout kjp","direction":"East","additional":"buildup 2000sqft 3bhk","landmark":"indal nagar","date":"2026-04-11 00:00:00","type_norm":"Bungalow","price_val":13000000,"price_unit":"total","area_norm":"Sambra"},{"sn":"1014","type":"Plot","area":"Sambra","size":"30*40","price":"38L","legal":"na kjp","direction":"east","additional":null,"landmark":"Nilaji Cross","date":"2026-03-23 00:00:00","type_norm":"Plot","price_val":3800000,"price_unit":"total","area_norm":"Sambra"},{"sn":"1015","type":"Bunglow","area":"Sambra","size":"30*40","price":"60L","legal":"Na kjp","direction":"West","additional":"2bhk 5 years","landmark":"Gokul Nagar","date":"2026-04-12 00:00:00","type_norm":"Bungalow","price_val":6000000,"price_unit":"total","area_norm":"Sambra"},{"sn":"1016","type":"Plot","area":"Sambra","size":"40*60","price":"70L","legal":"Na layout","direction":"North","additional":null,"landmark":"Behind officer mess","date":"2026-04-14 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Sambra"},{"sn":"1017","type":"plot","area":"Sambra road","size":"30*40","price":"23L","legal":"bond","direction":"south east corner","additional":null,"landmark":"NEAR POTDAR school","date":"2026-04-12 00:00:00","type_norm":"Plot","price_val":2300000,"price_unit":"total","area_norm":"Sambra Road"},{"sn":"1018","type":"plot","area":"Sambra road","size":"30*40","price":"25L","legal":"bond","direction":"south east corner","additional":null,"landmark":"NEAR POTDAR school","date":"2026-04-12 00:00:00","type_norm":"Plot","price_val":2500000,"price_unit":"total","area_norm":"Sambra Road"},{"sn":"1019","type":"plot","area":"sambra road","size":"23*50","price":"32L","legal":"b khata","direction":null,"additional":null,"landmark":"near by SC motor","date":"2026-05-15 00:00:00","type_norm":"Plot","price_val":3200000,"price_unit":"total","area_norm":"Sambra Road"},{"sn":"1020","type":"plot","area":"sambra road","size":"33*47","price":"41L","legal":"na cts","direction":"south","additional":null,"landmark":"near by sindolli cross","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":4100000,"price_unit":"total","area_norm":"Sambra Road"},{"sn":"1021","type":"Commercial","area":"Sambra road","size":"95 gunta","price":"32cr","legal":null,"direction":null,"additional":"10 lakh per month, Potdar International school","landmark":null,"date":"pending","type_norm":"Commercial","price_val":320000000,"price_unit":"total","area_norm":"Sambra Road"},{"sn":"1022","type":"Plot","area":"Sambra road","size":"30*85","price":"23L per gunta","legal":"Na","direction":"East","additional":"2 plots","landmark":"In patil Nagar","date":"2026-04-20 00:00:00","type_norm":"Plot","price_val":2300000,"price_unit":"per_gunta","area_norm":"Sambra Road"},{"sn":"1023","type":"Commercial","area":"Sambra road","size":"60*200 15 Gunta","price":"27L per","legal":"Commercial na","direction":"North","additional":"2km from airport","landmark":null,"date":"pending","type_norm":"Commercial","price_val":2700000,"price_unit":"total","area_norm":"Sambra Road"},{"sn":"1024","type":"Plot","area":"Sambra road","size":"27*77","price":"35L per","legal":"B khata","direction":null,"additional":null,"landmark":"Near potdar school","date":"2026-04-10 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Sambra Road"},{"sn":"1025","type":"Plot","area":"Sambra road","size":"30*42","price":"40L","legal":"Na kjp","direction":"East and west available","additional":null,"landmark":"Near nilji bus stop","date":null,"type_norm":"Plot","price_val":4000000,"price_unit":"total","area_norm":"Sambra Road"},{"sn":"1026","type":"Plot","area":"Sammed Nagar","size":"30x40","price":"33 L","legal":"NA layout","direction":"South","additional":"9 Meter road Develop area Main Road 1 km","landmark":"Tata showroom Udyambhag Bagh","date":"2026-04-25 00:00:00","type_norm":"Plot","price_val":3300000,"price_unit":"total","area_norm":"Sammed Nagar"},{"sn":"1027","type":"Plot","area":"sammed Nagar","size":"40x60","price":"67L","legal":"NA layout","direction":"East","additional":"9 Meter road Develop area Main Road 1 km","landmark":"Tata showroom Udyambhag Bagh","date":"2026-04-25 00:00:00","type_norm":"Plot","price_val":6700000,"price_unit":"total","area_norm":"Sammed Nagar"},{"sn":"1028","type":"Plot","area":"Sangameshwar nagar","size":"30*60","price":"1.25cr","legal":"na layout","direction":null,"additional":null,"landmark":"behind petrol pump","date":"2026-03-01 00:00:00","type_norm":"Plot","price_val":12500000,"price_unit":"total","area_norm":"Sangameshwar Nagar"},{"sn":"1029","type":"Plot","area":"sangameshwar nagar","size":"50*60","price":"2cr","legal":"na layout cts","direction":"East","additional":"100 feet road touch . corner plot","landmark":"near ice factory","date":"2026-02-27 00:00:00","type_norm":"Plot","price_val":20000000,"price_unit":"total","area_norm":"Sangameshwar Nagar"},{"sn":"1030","type":"Plot","area":"Sangameshwar nagar","size":"30*40","price":"50L","legal":"na layout cts","direction":"East","additional":null,"landmark":"near government training centre","date":"2026-02-27 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Sangameshwar Nagar"},{"sn":"1031","type":"plot","area":"Sangameshwar nagar","size":"30*50","price":"54L","legal":"Computer utara","direction":"west","additional":null,"landmark":"police training centre backsdie","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":5400000,"price_unit":"total","area_norm":"Sangameshwar Nagar"},{"sn":"1032","type":"plot","area":"sangameshwar nagar","size":"28*45","price":"65L","legal":"na layout","direction":"north","additional":null,"landmark":"NEAR Azam nagar cross","date":"2026-05-10 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Sangameshwar Nagar"},{"sn":"1033","type":"Bunglow","area":"Sangameshwar nagar","size":"27*43","price":"75L","legal":"na cts","direction":"east","additional":"2bhk 8 years old, single floor","landmark":"near training centre","date":"pendig","type_norm":"Bungalow","price_val":7500000,"price_unit":"total","area_norm":"Sangameshwar Nagar"},{"sn":"1034","type":"Plot","area":"Sangameshwar nagar","size":"30*57","price":"85L","legal":"na layout","direction":"north","additional":null,"landmark":"near training centre","date":"2026-02-28 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Sangameshwar Nagar"},{"sn":"1035","type":"Plot","area":"Sangameshwar Nagar","size":"40*60","price":"1.35cr","legal":"Na CTS","direction":null,"additional":null,"landmark":"Rehmaniya masjid","date":"2026-02-27 00:00:00","type_norm":"Plot","price_val":13500000,"price_unit":"total","area_norm":"Sangameshwar Nagar"},{"sn":"1036","type":"Bunglow","area":"Sangameshwar Nagar","size":"1600sqft","price":"1.45cr","legal":"Na CTS","direction":null,"additional":"3bhk 2200 Sqft builtup 8 years old duplex 3bhk","landmark":"Near training Centre","date":"pending","type_norm":"Bungalow","price_val":14500000,"price_unit":"total","area_norm":"Sangameshwar Nagar"},{"sn":"1037","type":"Bunglow","area":"Sangameshwar Nagar bunglow","size":"10,000sqft","price":"7 cr","legal":"Na CTS","direction":null,"additional":"8,000 sqft builtup triplex, 10,000 sqft. 24 years old","landmark":"Behind police quarters","date":"2026-04-11 00:00:00","type_norm":"Bungalow","price_val":70000000,"price_unit":"total","area_norm":"Sangameshwar Nagar Bunglow"},{"sn":"1038","type":"Plot","area":"Saraswati Nagar","size":"40*60","price":"92L","legal":"Na panchyat","direction":"North","additional":"Well present in the plot,","landmark":"3rd cross Saraswati Nagar","date":null,"type_norm":"Plot","price_val":9200000,"price_unit":"total","area_norm":"Saraswati Nagar"},{"sn":"1039","type":"Plot","area":"Sarthi nagar","size":"30*40","price":"42L","legal":"na","direction":"east","additional":null,"landmark":"irrigation colony near sahyadri nagar","date":"2026-03-27 00:00:00","type_norm":"Plot","price_val":4200000,"price_unit":"total","area_norm":"Sarthi Nagar"},{"sn":"1040","type":"Plot","area":"sarthi nagar","size":"28*40","price":"50L","legal":"na cts","direction":"north east corner","additional":null,"landmark":null,"date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Sarthi Nagar"},{"sn":"1041","type":"Plot","area":"Sarthi nagar","size":"30*40","price":"52L","legal":"Na CTS","direction":"West","additional":null,"landmark":"Near Bauxite road","date":"2026-03-28 00:00:00","type_norm":"Plot","price_val":5200000,"price_unit":"total","area_norm":"Sarthi Nagar"},{"sn":"1042","type":"PLOT","area":"Sarthi nagar","size":"30*40","price":"60L","legal":null,"direction":"SOUTH","additional":null,"landmark":"NEAR KEB STATION","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Sarthi Nagar"},{"sn":"1043","type":"Plot with construction","area":"Sarthi Nagar","size":"30*40 g+1","price":"1.20cr","legal":"Na CTS","direction":"south","additional":null,"landmark":"bus stand","date":"2026-04-16 00:00:00","type_norm":"Plot","price_val":12000000,"price_unit":"total","area_norm":"Sarthi Nagar"},{"sn":"1044","type":"Plot","area":"Sarthi Nagar","size":"30*40","price":"55L","legal":"Na CTS","direction":"South","additional":null,"landmark":"Police colony near sarthi nagar","date":"2026-04-11 00:00:00","type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Sarthi Nagar"},{"sn":"1045","type":"Plotable","area":"Savgaon","size":"5 acre","price":"4.5L per gunta","legal":null,"direction":null,"additional":"Cashew plantation","landmark":null,"date":null,"type_norm":"Plotable Land","price_val":450000,"price_unit":"per_gunta","area_norm":"Savgaon"},{"sn":"1046","type":"Commercial","area":"SC Motors","size":"45 gunta","price":"65 lakh gunta","legal":"NA CTS","direction":"North","additional":null,"landmark":null,"date":"pending","type_norm":"Commercial","price_val":6500000,"price_unit":"total","area_norm":"Sc Motors"},{"sn":"1047","type":"Plot","area":"shahapur","size":"24*87","price":"1.15cr","legal":"na cts","direction":null,"additional":null,"landmark":"alwan galli back side","date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":11500000,"price_unit":"total","area_norm":"Shahapur"},{"sn":"1048","type":"Bunglow","area":"Shahapur","size":"15*90","price":"1.20cr","legal":"Na CTS","direction":"East","additional":"Ground floor 2 blocks of 3 rooms, first floor 3bhk and second floor 2 master bedrooms and a hall totally 3500 sqft constrcution. 30 years old. Fully furnished.","landmark":"Near Prakash theatre","date":"2026-04-26 00:00:00","type_norm":"Bungalow","price_val":12000000,"price_unit":"total","area_norm":"Shahapur"},{"sn":"1049","type":"Bunglow","area":"Shahapur","size":"30*40","price":"1.25cr","legal":"Na layout cts","direction":"North","additional":"Old house made out of stone blocks","landmark":"In golmal galli, near marwadi peth","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":12500000,"price_unit":"total","area_norm":"Shahapur"},{"sn":"1050","type":"Bunglow","area":"shahapur","size":"40x70","price":"1.5cr","legal":"Na CTS","direction":"South","additional":"(1bhk)x2+2bhk+Hall 20 years old","landmark":"Near yash hospital","date":null,"type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"Shahapur"},{"sn":"1051","type":"Bunglow","area":"Shahapur","size":"33*43","price":"1.60cr","legal":"Na CTS kjp","direction":"West","additional":"2bhk","landmark":"Near old pb road near patson","date":"2026-04-20 00:00:00","type_norm":"Bungalow","price_val":16000000,"price_unit":"total","area_norm":"Shahapur"},{"sn":"1052","type":"Commercial","area":"Shahapur","size":"240sqft","price":"1.90cr","legal":null,"direction":null,"additional":"3 floors, 60k rental expectation.","landmark":"Bhatkande Galli, near library","date":"2026-04-20 00:00:00","type_norm":"Commercial","price_val":19000000,"price_unit":"total","area_norm":"Shahapur"},{"sn":"1053","type":"Commercial","area":"Shahapur","size":"39 gunta","price":"28L per gunta","legal":null,"direction":null,"additional":"Main double road touch","landmark":"Near shivaji garden","date":"2026-04-17 00:00:00","type_norm":"Commercial","price_val":2800000,"price_unit":"per_gunta","area_norm":"Shahapur"},{"sn":"1054","type":"Flat","area":"Shahapur","size":"980 sqft","price":"3800 per sqft","legal":null,"direction":null,"additional":"2nd floor 2 flats available","landmark":"Jed galli","date":"pending","type_norm":"Flat","price_val":3800,"price_unit":"per_sqft","area_norm":"Shahapur"},{"sn":"1055","type":"Plot","area":"Shahapur","size":"5 gunta","price":"50 lakh per gunta","legal":"NA CTS","direction":null,"additional":"with old house","landmark":"Saraswati road","date":"pending","type_norm":"Plot","price_val":5000000,"price_unit":"per_gunta","area_norm":"Shahapur"},{"sn":"1056","type":"bunglow","area":"shahapur","size":"20*20","price":"52L","legal":null,"direction":"west north","additional":"GF shop FF 1RK SF 1RK","landmark":"gade marg","date":"2026-05-04 00:00:00","type_norm":"Bungalow","price_val":5200000,"price_unit":"total","area_norm":"Shahapur"},{"sn":"1057","type":"Bunglow","area":"Shahapur","size":"18*90","price":"99L","legal":"Na cts","direction":"west","additional":"3floor","landmark":"Mahadwar road","date":"pending","type_norm":"Bungalow","price_val":9900000,"price_unit":"total","area_norm":"Shahapur"},{"sn":"1058","type":"Block Commercial","area":"Shahapur","size":"250 sqft","price":null,"legal":null,"direction":"West","additional":"8500 per sqft","landmark":"Shastri nagar","date":"2026-05-12 00:00:00","type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Shahapur"},{"sn":"1059","type":"Block Commercial","area":"Shahapur","size":"350-500 sqft","price":null,"legal":null,"direction":"West","additional":"Three (3) 14-20 lakhs","landmark":"Shastri nagar","date":"2026-05-12 00:00:00","type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Shahapur"},{"sn":"1060","type":"Block Commercial","area":"Shahapur","size":"350 Sqft","price":null,"legal":null,"direction":"West","additional":"8500 per sqft","landmark":"Shastri nagar","date":"2026-05-12 00:00:00","type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Shahapur"},{"sn":"1061","type":"Flat","area":"Shahapur","size":"1666-1800 sqft","price":null,"legal":null,"direction":null,"additional":"Three (3) Penthouse 4500 per sqft","landmark":"Shastri nagar","date":"2026-05-12 00:00:00","type_norm":"Flat","price_val":null,"price_unit":null,"area_norm":"Shahapur"},{"sn":"1062","type":"Plot","area":"Shahapur","size":"16*96","price":"1.30cr","legal":"Na cts","direction":null,"additional":null,"landmark":"Mahadwar road 3rd cross","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":13000000,"price_unit":"total","area_norm":"Shahapur"},{"sn":"1063","type":"plot","area":"Shahapur","size":"80*85","price":"45L per gunta","legal":"Na cts","direction":null,"additional":null,"landmark":"Aptekar galli","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":4500000,"price_unit":"per_gunta","area_norm":"Shahapur"},{"sn":"1064","type":"Bunglow","area":"Shahapur","size":"20*55","price":"72L","legal":"Na cts","direction":"North","additional":"3 floor 2bhk seprate 12years old building","landmark":null,"date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":7200000,"price_unit":"total","area_norm":"Shahapur"},{"sn":"1065","type":"Bunglow","area":"Shahapur Bharat Nagar","size":"18*100","price":"1cr","legal":"Na cts","direction":"East","additional":"Single floor 3bhk 25 years old","landmark":"Near Indian bank","date":null,"type_norm":"Bungalow","price_val":10000000,"price_unit":"total","area_norm":"Shahapur Bharat Nagar"},{"sn":"1066","type":"Commercial","area":"Shahapur bhoj galli","size":"12*50","price":"1cr","legal":"Cts","direction":"South","additional":null,"landmark":"7th cross","date":"2026-04-20 00:00:00","type_norm":"Commercial","price_val":10000000,"price_unit":"total","area_norm":"Shahapur Bhoj Galli"},{"sn":"1067","type":"Plot","area":"Shahapur Gokul Nagar","size":"3.5 gunta","price":"69L per gunta","legal":"Na layout","direction":"West","additional":null,"landmark":"Opp bluray","date":"pending","type_norm":"Plot","price_val":6900000,"price_unit":"per_gunta","area_norm":"Shahapur Gokul Nagar"},{"sn":"1068","type":"Plot","area":"Shahapur jed galli","size":"28*145","price":"2.5cr","legal":"Cts","direction":"South","additional":null,"landmark":"7th cross","date":"2026-04-20 00:00:00","type_norm":"Plot","price_val":25000000,"price_unit":"total","area_norm":"Shahapur Jed Galli"},{"sn":"1069","type":"Bunglow","area":"Shahapur Kapileswar colony","size":"30*60","price":"1.20cr","legal":"Na layout cts","direction":"East","additional":"Near bhatkande school, 15 years old","landmark":"Near bhatkande school","date":"have to conifrm","type_norm":"Bungalow","price_val":12000000,"price_unit":"total","area_norm":"Shahapur Kapileswar Colony"},{"sn":"1070","type":"Plot","area":"Shahapur Kapileswar Colony","size":"2002sqft","price":"95L","legal":"Na cts","direction":"West","additional":null,"landmark":"Near Riddhi Siddhi mandir","date":"pending","type_norm":"Plot","price_val":9500000,"price_unit":"total","area_norm":"Shahapur Kapileswar Colony"},{"sn":"1071","type":"Plot","area":"Shahpur","size":"34*83","price":"2.5cr","legal":"na cts","direction":"south","additional":null,"landmark":"baswan galli","date":"2026-05-12 00:00:00","type_norm":"Plot","price_val":25000000,"price_unit":"total","area_norm":"Shahpur"},{"sn":"1072","type":"Flat","area":"Shahpur","size":"980 sqft","price":"38 lakhs","legal":null,"direction":"East","additional":"2 BHK, 2 IInd floor","landmark":"Bhoj Galli","date":"2026-03-23 00:00:00","type_norm":"Flat","price_val":3800000,"price_unit":"total","area_norm":"Shahpur"},{"sn":"1073","type":"PLot","area":"Shahu nagar","size":"40*50","price":"1.20cr","legal":"na cts","direction":"west","additional":null,"landmark":"in vinayax society","date":"2026-03-28 00:00:00","type_norm":"Plot","price_val":12000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1074","type":"Bunglow","area":"Shahu nagar","size":"40*60","price":"1.25cr","legal":"na layout cts","direction":"east","additional":"3bhk+2bhk external stairs, ground 8 years and first floor 5 years","landmark":"near last bus stop","date":"2026-04-29 00:00:00","type_norm":"Bungalow","price_val":12500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1075","type":"bunglow","area":"shahu nagar","size":"32*55","price":"1.30cr","legal":"na cts kjp","direction":"south west corner","additional":"g+2 3bhk+duplex 4bhk 30k current rent","landmark":"near last bus stop","date":"2026-04-10 00:00:00","type_norm":"Bungalow","price_val":13000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1076","type":"Bunglow","area":"shahu nagar","size":"1400sqft","price":"1.45cr","legal":"na cts","direction":"north","additional":"3 floor 4bhk with lift","landmark":"near sbi bank","date":"2026-05-09 00:00:00","type_norm":"Bungalow","price_val":14500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1077","type":"Bunglow","area":"Shahu Nagar","size":"65*25","price":"1.5 cr","legal":"Bond","direction":null,"additional":"10-12 yr's 2bhk 2bhk+","landmark":"near joshi colony","date":"2026-02-27 00:00:00","type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1078","type":"Bunglow","area":"shahu nagar","size":"33*55","price":"1.5cr","legal":"computer utara","direction":null,"additional":"GF 3bhk+FF 1bhk","landmark":"near by last bus stop","date":"2026-04-21 00:00:00","type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1079","type":"Bunglow","area":"shahu nagar","size":"33*55","price":"1.5cr","legal":"computer utara","direction":null,"additional":"GF 3bhk+FF 1bhk","landmark":null,"date":"2026-04-21 00:00:00","type_norm":"Bungalow","price_val":15000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1080","type":"Plot","area":"Shahu nagar","size":"20*45","price":"32L","legal":"na layout","direction":"north","additional":null,"landmark":"near datta mandir","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":3200000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1081","type":"plot","area":"shahu nagar","size":"30*40","price":"35L","legal":"11b subregister","direction":"north","additional":null,"landmark":"in matoshree colony","date":"2026-04-12 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1082","type":"plot","area":"shahu nagar","size":"30x40","price":"35L","legal":"11b form","direction":null,"additional":null,"landmark":"matoshree colony","date":"2026-04-12 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1083","type":"Plot","area":"Shahu nagar","size":"30*40","price":"35L","legal":"Computer utara","direction":"south","additional":null,"landmark":"near datta mandir","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1084","type":"Plot","area":"shahu nagar","size":"30*40","price":"36L","legal":"na","direction":"north east corner and east also available","additional":"canara bank loan approved","landmark":"near pickle factory","date":"2026-04-06 00:00:00","type_norm":"Plot","price_val":3600000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1085","type":"PLot","area":"Shahu nagar","size":"28*40","price":"40L","legal":"panchayat na","direction":"west","additional":null,"landmark":"in beneke layout","date":"2026-03-28 00:00:00","type_norm":"Plot","price_val":4000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1086","type":"Bunglow","area":"Shahu nagar","size":"800sqft","price":"40L","legal":"na cts","direction":"east facing","additional":"2bhk+ 1rk 20 years old","landmark":"4th cross near ganesh temple","date":"2026-04-13 00:00:00","type_norm":"Bungalow","price_val":4000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1087","type":"plot","area":"shahu nagar","size":"30*40","price":"40L","legal":"na panchayat","direction":"south","additional":null,"landmark":"near pickle factory","date":"2026-05-12 00:00:00","type_norm":"Plot","price_val":4000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1088","type":"plot","area":"shahu nagar","size":"34*50","price":"42L","legal":"Computer utara","direction":null,"additional":null,"landmark":"near by sangam galli last bus stop","date":"2026-04-26 00:00:00","type_norm":"Plot","price_val":4200000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1089","type":"Flat","area":"Shahu nagar","size":"1100sqft","price":"45L","legal":null,"direction":null,"additional":"lift, 24/7 water 2 flats per floor","landmark":"near wellness","date":"2026-02-26 00:00:00","type_norm":"Flat","price_val":4500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1090","type":"Plot","area":"Shahu nagar","size":"30*40","price":"50L","legal":"na layout cts","direction":"south","additional":null,"landmark":"near matoshree colony","date":"2026-04-06 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1091","type":"Plot","area":"Shahu nagar","size":"30*40","price":"55 lakhs","legal":"NA CTS","direction":"South","additional":null,"landmark":"Near 2 nd bus stop","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1092","type":"Plot","area":"Shahu Nagar","size":"30*40","price":"55 lakhs","legal":"NA Layout CTS","direction":"South","additional":null,"landmark":"Vinayak Colony","date":"pending","type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1093","type":"bunglow","area":"shahu nagar","size":"30*40","price":"55L","legal":"b khata","direction":"north","additional":"2bhk single floor 7 years","landmark":"near last bus stop","date":"2026-05-16 00:00:00","type_norm":"Bungalow","price_val":5500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1094","type":"plot","area":"shahu nagar","size":"5 gunta","price":"55L per gunta","legal":"Na cts layout","direction":null,"additional":null,"landmark":"Near by annapurnawadi","date":"2026-05-08 00:00:00","type_norm":"Plot","price_val":5500000,"price_unit":"per_gunta","area_norm":"Shahu Nagar"},{"sn":"1095","type":"plot","area":"shahu nagar","size":"5 gunta","price":"55L per gunta","legal":"Na cts layout","direction":null,"additional":null,"landmark":"Near by annapurnawadi","date":"2026-05-08 00:00:00","type_norm":"Plot","price_val":5500000,"price_unit":"per_gunta","area_norm":"Shahu Nagar"},{"sn":"1096","type":"Plot","area":"Shahu nagar","size":"30*50","price":"56L","legal":"na panchayat","direction":"north","additional":null,"landmark":"near datta mandir","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":5600000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1097","type":"plot","area":"shahu nagar","size":"30*60","price":"60L","legal":"panchayat na","direction":"east","additional":null,"landmark":"near pickle factory","date":"2026-04-28 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1098","type":"Bunglow","area":"Shahu nagar","size":"30*40","price":"80 lakhs","legal":"NA Layout CTS","direction":"East","additional":"13 yr's old","landmark":null,"date":"2026-11-22 00:00:00","type_norm":"Bungalow","price_val":8000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1099","type":"Bunglow","area":"Shahu nagar","size":"25*47","price":"85L","legal":"Na layout","direction":null,"additional":"Under construction triplex ground parking 2bhk+2bhk","landmark":"Near last bus stop","date":"pending","type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1100","type":"block commercial","area":"shahu nagar","size":"1200sqft","price":"95L","legal":null,"direction":null,"additional":"ground floor","landmark":"near by SC motor","date":"2026-04-26 00:00:00","type_norm":"Commercial","price_val":9500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1101","type":"Bunglow","area":"Shahu nagar","size":"30*40","price":null,"legal":null,"direction":"East","additional":"14 yr's , Ground floor, 2 BHK","landmark":null,"date":"2026-11-22 00:00:00","type_norm":"Bungalow","price_val":null,"price_unit":null,"area_norm":"Shahu Nagar"},{"sn":"1102","type":"plot","area":"Shahu nagar","size":"25*40","price":null,"legal":null,"direction":null,"additional":null,"landmark":null,"date":"2026-03-28 00:00:00","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Shahu Nagar"},{"sn":"1103","type":"Bunglow","area":"Shahu nagar","size":"40*39","price":"1.05cr","legal":"Na CTS","direction":"East","additional":"Basement 2bhk+ground floor 1bhk +2nd floor 2bedrooms bathroom toilet.","landmark":"In benake layout","date":"pending","type_norm":"Bungalow","price_val":10500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1104","type":"Bunglow","area":"Shahu nagar","size":"40*60","price":"1.40cr","legal":"Na kjp","direction":null,"additional":"Duplex 3bhk","landmark":"Near durga canteen","date":null,"type_norm":"Bungalow","price_val":14000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1105","type":"Bunglow","area":"Shahu nagar","size":"30*85","price":"2.35cr","legal":"Na CTS","direction":null,"additional":"5bhk (2bhk+2bhk) backside for rent","landmark":null,"date":"2026-04-25 00:00:00","type_norm":"Bungalow","price_val":23500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1106","type":"Plot","area":"Shahu nagar","size":"30*40N, 20*36S, 30*40s,1440s","price":"2750₹ per sqft","legal":"Na panchayat","direction":"All facing available","additional":null,"landmark":"After Pawashe layout","date":"pending","type_norm":"Plot","price_val":2750,"price_unit":"per_sqft","area_norm":"Shahu Nagar"},{"sn":"1107","type":"Plot","area":"Shahu nagar","size":"30*40","price":"35L","legal":"Na layout","direction":"East","additional":null,"landmark":"Near last bus stop","date":"2026-04-20 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1108","type":"Plot","area":"Shahu nagar","size":"25*40","price":"42L","legal":"Na layout. Cts","direction":"East","additional":null,"landmark":null,"date":"2026-04-10 00:00:00","type_norm":"Plot","price_val":4200000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1109","type":"Plot","area":"Shahu nagar","size":"30*40","price":"55L","legal":"Na layout","direction":null,"additional":null,"landmark":"Vinayak society plot","date":null,"type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1110","type":"Plot","area":"Shahu nagar","size":"40*50","price":"60 lakhs","legal":"Na CTS","direction":"South","additional":null,"landmark":"Parth apartment right from there","date":"2026-04-10 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1111","type":"Plot","area":"Shahu nagar","size":"2085sqft","price":"60L","legal":"Na layout panchyat 11b","direction":"North","additional":null,"landmark":"Near Datta mandir","date":"pending","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1112","type":"Plot","area":"Shahu nagar","size":"30*50","price":"65L","legal":"Na layout panchayat","direction":"East","additional":null,"landmark":"Datta galli","date":"2026-04-10 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1113","type":"Plot","area":"Shahu nagar","size":"31*71","price":"70L","legal":"Na layout cts","direction":"South.","additional":null,"landmark":"Near Vinayak colony .","date":"2026-04-12 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Shahu Nagar"},{"sn":"1114","type":"Bunglow","area":"Shahu nagr","size":"30*40","price":"95L","legal":"Na CTS","direction":"south","additional":"Ground floor 2bhk+2bhk","landmark":"near by vinayak colony","date":"2026-04-21 00:00:00","type_norm":"Bungalow","price_val":9500000,"price_unit":"total","area_norm":"Shahu Nagr"},{"sn":"1115","type":"Plot","area":"Shahunagar","size":"30x60","price":"3400r per sqft","legal":"na layout","direction":"east","additional":null,"landmark":"near last bus stop","date":"pending","type_norm":"Plot","price_val":3400,"price_unit":"per_sqft","area_norm":"Shahunagar"},{"sn":"1116","type":"Flat","area":"Shanivar khoot","size":"1900sqft","price":"Check again","legal":null,"direction":null,"additional":"First floor 2bhk and terrace construction access.","landmark":null,"date":"2026-05-12 00:00:00","type_norm":"Flat","price_val":null,"price_unit":null,"area_norm":"Shanivar Khoot"},{"sn":"1117","type":"plot","area":"shastri nagar","size":"35*50","price":"1.10cr","legal":null,"direction":"south","additional":null,"landmark":"near by gujrat bhavan","date":"pending","type_norm":"Plot","price_val":11000000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1118","type":"Bunglow","area":"Shastri nagar","size":"30*60","price":"1.35cr","legal":"na cts","direction":"west","additional":"10 years old 3bhk","landmark":"5th cross","date":"2026-05-08 00:00:00","type_norm":"Bungalow","price_val":13500000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1119","type":"Plot","area":"Shastri nagar","size":"3 gunta 3300sqft","price":"1.4cr","legal":"Na CTS","direction":"West","additional":null,"landmark":"9th cross behind Daivadnya school","date":"pending","type_norm":"Plot","price_val":14000000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1120","type":"bunglow","area":"shastri nagar","size":"20*45","price":"1cr","legal":"na cts","direction":"east","additional":null,"landmark":null,"date":"pending","type_norm":"Bungalow","price_val":10000000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1121","type":"plot","area":"shastri nagar","size":"38*50","price":"1cr","legal":"na cts","direction":"south","additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":10000000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1122","type":"bunglow","area":"shastri nagar","size":"50*60","price":"2.5cr","legal":"na layout","direction":"east","additional":"furnished 18 years old with car parking and garden","landmark":"near deccan hospital","date":"2026-05-09 00:00:00","type_norm":"Bungalow","price_val":25000000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1123","type":"Bunglow","area":"Shastri nagar","size":"40*70","price":"3.15Cr","legal":"Na cts","direction":"North","additional":"3 floor g+2 18 years old","landmark":"Near patiDhar bhavan","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":31500000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1124","type":"plot","area":"shastri nagar","size":"26*32","price":"50L","legal":"na cts","direction":"east","additional":null,"landmark":"7th cross","date":"2026-04-20 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1125","type":"Plot","area":"Shastri nagar","size":"30*40","price":"60L","legal":"na cts","direction":"south","additional":null,"landmark":"near dnyan mandir school","date":"2026-03-23 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1126","type":"plot","area":"shastri nagar","size":"30*46","price":"65L","legal":"na cts","direction":null,"additional":null,"landmark":"6th cross","date":"2026-04-04 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1127","type":"plot","area":"shastri nagar","size":"38*70","price":"70L per gunta","legal":"na cts","direction":null,"additional":null,"landmark":null,"date":"2026-04-15 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"per_gunta","area_norm":"Shastri Nagar"},{"sn":"1128","type":"Plot","area":"shastri nagar","size":"31*37","price":"75L","legal":"na cts","direction":"north east corner","additional":null,"landmark":"near raikar clinic","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1129","type":"Plot","area":"shastri nagar","size":"26*80","price":"85L","legal":"na","direction":null,"additional":null,"landmark":"near 9th cross","date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1130","type":"Flat","area":"Shastri nagar","size":"4bhk","price":null,"legal":null,"direction":null,"additional":"1792sqft 1675sqft 1685sqf 4bhk penthouse with completion certificate","landmark":null,"date":"2026-05-15 00:00:00","type_norm":"Flat","price_val":null,"price_unit":null,"area_norm":"Shastri Nagar"},{"sn":"1131","type":"Bunglow","area":"Shastri Nagar","size":"21*45","price":"1.05cr","legal":"Na CTS","direction":"east","additional":"g+1 fully furnished 2bhk+ 1bhk1bhk+1 guest room 14 years old 25k retal income","landmark":null,"date":"3rd april","type_norm":"Bungalow","price_val":10500000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1132","type":"Plot","area":"Shastri Nagar","size":"30*70","price":"1.10cr","legal":"Na CTS","direction":"East","additional":null,"landmark":null,"date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":11000000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1133","type":"Plot","area":"Shastri Nagar","size":"40*70","price":"1.2cr","legal":"Na cts","direction":null,"additional":null,"landmark":"4th cross","date":"availibility not confirmed","type_norm":"Plot","price_val":12000000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1134","type":"Bunglow","area":"Shastri Nagar","size":"25*45","price":"1.35cr","legal":null,"direction":"East","additional":"12 years old, 2bhk+2bhk.","landmark":"5th cross near Gujrat bhavan","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":13500000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1135","type":"Bunglow","area":"Shastri Nagar","size":"36*47","price":"1.40cr","legal":"Na CTS","direction":null,"additional":"25 years old building 36k rent current. Ground floor (2bhk+1bh,) First floor 2bhk+2bhk+1bhk, (2nd floor 2bhk)","landmark":"4th Cross","date":"pending","type_norm":"Bungalow","price_val":14000000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1136","type":"plot","area":"Shastri Nagar","size":"40*80","price":"1.50cr","legal":"Na CTS","direction":"North","additional":null,"landmark":"Behind deccan hospital","date":"pending","type_norm":"Plot","price_val":15000000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1137","type":"Commercial","area":"Shastri Nagar","size":"25*100","price":"2.60cr","legal":"12 years","direction":"East","additional":"10 block, 3 Commercial shops 1 lakhs per month rent","landmark":"Near ganesh temple","date":"2026-04-17 00:00:00","type_norm":"Commercial","price_val":26000000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1138","type":"Bunglow","area":"Shastri Nagar","size":"20*50","price":"35L","legal":"Na cts","direction":"South","additional":"3bhk first floor only independent","landmark":"PatiDhar bhavan","date":"2026-05-02 00:00:00","type_norm":"Bungalow","price_val":3500000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1139","type":"Flat","area":"Shastri Nagar","size":"1650 sqft and 1792 sqt","price":"4500₹ per sqft","legal":null,"direction":null,"additional":"Duplex penthouse 4bhk","landmark":"First cross","date":"2026-05-15 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Shastri Nagar"},{"sn":"1140","type":"Block Commercial","area":"Shastri Nagar","size":"267 and 457 and 370 side by side","price":"5.5k per sqft","legal":null,"direction":null,"additional":null,"landmark":"First cross","date":"2026-05-15 00:00:00","type_norm":"Commercial","price_val":5500,"price_unit":"per_sqft","area_norm":"Shastri Nagar"},{"sn":"1141","type":"Block Commercial","area":"Shastri Nagar","size":"475 and 360 side by side","price":"5.5k per sqft","legal":null,"direction":"West","additional":"Ground floor","landmark":"First cross","date":"2026-05-15 00:00:00","type_norm":"Commercial","price_val":5500,"price_unit":"per_sqft","area_norm":"Shastri Nagar"},{"sn":"1142","type":"Plot","area":"Shastri Nagar","size":"30*60","price":"75L","legal":"Na layout","direction":"North","additional":null,"landmark":"Near patidhar bhavan","date":"2026-03-21 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1143","type":"Bunglow","area":"Shastri Nagar","size":"30*40","price":"75L","legal":"Na layout","direction":"East","additional":"15 years old","landmark":"near by patidhar bhavan","date":"2026-04-23 00:00:00","type_norm":"Bungalow","price_val":7500000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1144","type":"plot","area":"shastri nagar","size":"30*60","price":"85L","legal":"na cts","direction":"north","additional":null,"landmark":null,"date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Shastri Nagar"},{"sn":"1145","type":"Plotable","area":"Shastri Nagar","size":"60 guntas","price":null,"legal":"Plotbale","direction":null,"additional":null,"landmark":"Near railway station","date":"pending","type_norm":"Plotable Land","price_val":null,"price_unit":null,"area_norm":"Shastri Nagar"},{"sn":"1146","type":"Block commercial","area":"sheri galli","size":"2300sqft","price":null,"legal":null,"direction":null,"additional":null,"landmark":null,"date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Sheri Galli"},{"sn":"1147","type":"Block commercial","area":"Shetty galli","size":"20*60","price":"1.25cr","legal":null,"direction":null,"additional":null,"landmark":null,"date":"2026-04-22 00:00:00","type_norm":"Commercial","price_val":12500000,"price_unit":"total","area_norm":"Shetty Galli"},{"sn":"1148","type":"Bunglow","area":"Shindoli","size":"40*40","price":"1.25cr","legal":"Na cts","direction":"north west","additional":"2 floor GF 1bhk+3bhk","landmark":"Gokul nagar","date":"2026-04-24 00:00:00","type_norm":"Bungalow","price_val":12500000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1149","type":"Plot","area":"Shindoli","size":"30*40","price":"17L","legal":"Na layout kjp","direction":null,"additional":null,"landmark":"Near gopal jinagouda school","date":"19th dec","type_norm":"Plot","price_val":1700000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1150","type":"PLOT","area":"shindoli","size":"30*40","price":"22 L","legal":"na layout boda for kjp","direction":"east","additional":null,"landmark":"karanataka house bord","date":"2026-04-14 00:00:00","type_norm":"Plot","price_val":2200000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1151","type":"Plot","area":"shindoli","size":"30*40","price":"24L","legal":"na kjp","direction":"east","additional":null,"landmark":"sai nagar","date":"2026-04-14 00:00:00","type_norm":"Plot","price_val":2400000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1152","type":"Plot","area":"shindoli","size":"30x40","price":"25L","legal":null,"direction":"west","additional":null,"landmark":"gagnadhar nagar","date":"2026-04-14 00:00:00","type_norm":"Plot","price_val":2500000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1153","type":"plot","area":"shindoli","size":"30*40","price":"27L","legal":"na kjp","direction":"west","additional":null,"landmark":"mahalaxmi godown near ksrtc colony","date":"2026-04-14 00:00:00","type_norm":"Plot","price_val":2700000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1154","type":"Plot","area":"shindoli","size":"30x50","price":"28L","legal":"na layout kjp","direction":"east","additional":"both side roads","landmark":"Near suvarna city layout","date":"2026-04-14 00:00:00","type_norm":"Plot","price_val":2800000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1155","type":"Layout","area":"Shindoli","size":"30*42","price":"3000 per sqft","legal":null,"direction":null,"additional":"30*42 3 plots","landmark":"gokul nagar","date":"2026-05-12 00:00:00","type_norm":"Layout","price_val":3000,"price_unit":"per_sqft","area_norm":"Shindoli"},{"sn":"1156","type":"plot","area":"shindoli","size":"30*40","price":"30L","legal":null,"direction":null,"additional":null,"landmark":"near by airport road","date":"2026-05-15 00:00:00","type_norm":"Plot","price_val":3000000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1157","type":"plot","area":"shindoli","size":"30*50","price":"32L","legal":null,"direction":"east","additional":null,"landmark":"gangadhar nagar, jinagouda school","date":null,"type_norm":"Plot","price_val":3200000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1158","type":"bunglow","area":"shindoli","size":"20*40","price":"40L","legal":"Na cts","direction":null,"additional":"2bhk 3-4 years old","landmark":"near by pant nagar","date":"2026-04-22 00:00:00","type_norm":"Bungalow","price_val":4000000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1159","type":"Plot","area":"Shindoli","size":"30*60","price":"42L","legal":"Na layout","direction":"West","additional":null,"landmark":"Near sanjeevani ganesh temple, Shindoli cross In India society","date":"pending","type_norm":"Plot","price_val":4200000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1160","type":"Bunglow","area":"Shindoli","size":"968sqft","price":"45L","legal":"Na kjp","direction":"East corner and south","additional":"2bhk single floor 1050sqft builtup","landmark":"Jinagouda public school","date":"2026-04-14 00:00:00","type_norm":"Bungalow","price_val":4500000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1161","type":"Bunglow","area":"Shindoli","size":"30*40","price":"50 lakhs","legal":null,"direction":"West","additional":"5 yr's old","landmark":"Gokul nagar","date":"2026-05-02 00:00:00","type_norm":"Bungalow","price_val":5000000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1162","type":"Bunglow","area":"Shindoli","size":"30*40","price":"50L","legal":"Na kjp","direction":"West","additional":"5 year old 2bhk","landmark":"Sai nagar","date":"2026-04-12 00:00:00","type_norm":"Bungalow","price_val":5000000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1163","type":"bunglow","area":"shindoli","size":"30*38","price":"54L","legal":"na layout","direction":"west","additional":"2bhk ,april 2026","landmark":"sai mandir in Sai colony","date":"2026-04-09 00:00:00","type_norm":"Bungalow","price_val":5400000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1164","type":"Plot","area":"Shindoli","size":"40*60","price":"60 L","legal":"KHB layout","direction":"South","additional":null,"landmark":"Near water tank","date":"2026-04-07 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1165","type":"Bunglow","area":"Shindoli","size":"30*40","price":"62L","legal":"na layout","direction":"south plot east door","additional":"pop in all rooms, borewell, drainage","landmark":"indal nagar near bhartesh polytecnic","date":"pending","type_norm":"Bungalow","price_val":6200000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1166","type":"Bunglow","area":"Shindoli","size":"30*40","price":"64L","legal":"Na layout","direction":"North","additional":"2Bhk","landmark":"mahalaxmipuram","date":"2026-04-12 00:00:00","type_norm":"Bungalow","price_val":6400000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1167","type":"Bunglow","area":"shindoli","size":"40*60","price":"65l","legal":"NA layout","direction":null,"additional":null,"landmark":"near indal","date":"2026-04-14 00:00:00","type_norm":"Bungalow","price_val":6500000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1168","type":"Bunglow","area":"shindoli","size":"30*38","price":"68L","legal":"na layout kjp","direction":"north east corner","additional":"3bhp duplex,ready to move","landmark":"300 meters from indal nagar bus Stop","date":"2026-04-09 00:00:00","type_norm":"Bungalow","price_val":6800000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1169","type":"Bunglow","area":"Shindoli","size":"28*30","price":"70L","legal":"Na layout kjp","direction":"North","additional":null,"landmark":"Indal nagar near jinagouda school","date":"2026-04-14 00:00:00","type_norm":"Bungalow","price_val":7000000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1170","type":"Bunglow","area":"Shindoli","size":"30*50","price":"70L","legal":"Na layout","direction":"South plot east door","additional":"Simi furnished pop in all rooms, tv unit, borewell and panchayat connection","landmark":"Shri ram. Nagar 14th near bhartesh college","date":"2026-04-14 00:00:00","type_norm":"Bungalow","price_val":7000000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1171","type":"Bunglow","area":"Shindoli","size":"936sqft","price":"75L","legal":"Na layout","direction":"North east corner","additional":"Duplex 3bhk","landmark":"Indal nagar 7th cross","date":"2026-04-14 00:00:00","type_norm":"Bungalow","price_val":7500000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1172","type":"Bunglow","area":"Shindoli","size":"30*50","price":"80L","legal":"Na layout","direction":"East","additional":"2bhk+1bhk new","landmark":"Near Gangadhar nagar road","date":"2026-04-18 00:00:00","type_norm":"Bungalow","price_val":8000000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1173","type":"Bunglow","area":"Shindoli","size":"30*40","price":"85L","legal":"Na layout","direction":null,"additional":"1600 sqft 2bhk+2bhk corner building","landmark":"7th cross","date":"2026-04-14 00:00:00","type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1174","type":"Bunglow","area":"shindoli","size":"30*40","price":"85L","legal":"na kjp","direction":"south","additional":"new duplex 4bhk Under-construction","landmark":null,"date":"2026-05-15 00:00:00","type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1175","type":"Bunglow","area":"Shindoli","size":"40*31","price":"95L","legal":null,"direction":"south","additional":"4bhk duplex","landmark":"gokul nagar","date":"14 April Agent","type_norm":"Bungalow","price_val":9500000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1176","type":"bunglow","area":"shindoli","size":"30*50","price":null,"legal":"na kjp","direction":"South","additional":null,"landmark":null,"date":null,"type_norm":"Bungalow","price_val":null,"price_unit":null,"area_norm":"Shindoli"},{"sn":"1177","type":"Bunglow","area":"Shindoli","size":"40*60","price":"1.35cr","legal":"Na layout kjo","direction":"East","additional":"Single floor east facing fully furnished newly constructed 2 years old","landmark":"7th cross","date":"2026-04-13 00:00:00","type_norm":"Bungalow","price_val":13500000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1178","type":"PLot","area":"shindoli","size":"40*60","price":"30L","legal":"Na cts","direction":null,"additional":null,"landmark":"near by modaga","date":"2026-04-16 00:00:00","type_norm":"Plot","price_val":3000000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1179","type":"plot","area":"shindoli","size":"30*40","price":"52L","legal":"Na layout","direction":"West","additional":null,"landmark":null,"date":"2026-05-05 00:00:00","type_norm":"Plot","price_val":5200000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1180","type":"Bunglow","area":"Shindoli","size":"30*40","price":"92L","legal":"Na layout","direction":null,"additional":"4bhk Duplex with 2 master bedrooms 2 Halls 2regular bedrooms and a kitchen borewell, drainage all facilities provides","landmark":"Gokul Nagar shindoli cross","date":null,"type_norm":"Bungalow","price_val":9200000,"price_unit":"total","area_norm":"Shindoli"},{"sn":"1181","type":"Plot","area":"Shindoli Gokul Nagar","size":"30*40","price":"25Lakhs","legal":"Na layout","direction":"West","additional":null,"landmark":null,"date":null,"type_norm":"Plot","price_val":2500000,"price_unit":"total","area_norm":"Shindoli Gokul Nagar"},{"sn":"1182","type":"Plot","area":"Shindoli mal","size":"30*40","price":"10L","legal":"Non na","direction":"East","additional":"Near suvarna vidhan souda","landmark":null,"date":"pending","type_norm":"Plot","price_val":1000000,"price_unit":"total","area_norm":"Shindoli Mal"},{"sn":"1183","type":"Industrial","area":"Shinnoli","size":"1 acre","price":"10.5cr","legal":"Industrial na","direction":null,"additional":"36,000 sqft builtup with office and 100hp current borewell. And raim water harvesting, with current ongoing rent of lakh","landmark":"On main amboli road","date":null,"type_norm":"Industrial","price_val":105000000,"price_unit":"total","area_norm":"Shinnoli"},{"sn":"1184","type":"Flat","area":"shivabasava Nagar","size":"F1 939sqftF2 1036sqftF3 1196F4 931sqft","price":"600per sqft","legal":null,"direction":null,"additional":"2 BHK 3 BHK more spacious hall modern kitchen master bedrooms balcony solar lift power backup red bricks car parking","landmark":"KPTCL Hall shivabasava Nagar","date":null,"type_norm":"Flat","price_val":600,"price_unit":"per_sqft","area_norm":"Shivabasava Nagar"},{"sn":"1185","type":"Plot","area":"shivaji nagar","size":"40*60","price":"1.10cr","legal":"na cts","direction":"south west corner","additional":null,"landmark":"Dhumale hospital","date":"2026-04-12 00:00:00","type_norm":"Plot","price_val":11000000,"price_unit":"total","area_norm":"Shivaji Nagar"},{"sn":"1186","type":"Bunglow","area":"Shivaji Nagar","size":"42*70","price":"2.8 cr","legal":"Na cts","direction":"east","additional":"3 BHK 2 blocks, 2 BHK 3 Blocks, 1 BHK 3 blocks","landmark":null,"date":"24 Aapril","type_norm":"Bungalow","price_val":28000000,"price_unit":"total","area_norm":"Shivaji Nagar"},{"sn":"1187","type":"Bunglow","area":"shivaji nagar","size":"13.5*78","price":"70L","legal":"Na cts","direction":"south","additional":"2 floor 1bhk+ FF 3bhk","landmark":"near by treeveni hotel","date":"2026-04-21 00:00:00","type_norm":"Bungalow","price_val":7000000,"price_unit":"total","area_norm":"Shivaji Nagar"},{"sn":"1188","type":"plot","area":"shivaji nagar","size":"23*80","price":"80L","legal":"na cts","direction":null,"additional":null,"landmark":"near shivaji nagat petrol pump","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":8000000,"price_unit":"total","area_norm":"Shivaji Nagar"},{"sn":"1189","type":"Plot","area":"Shivaji Nagar","size":"24x70","price":"95 L","legal":"NA CTS","direction":"North","additional":"old building","landmark":"Near RTO circle","date":"2026-04-12 00:00:00","type_norm":"Plot","price_val":9500000,"price_unit":"total","area_norm":"Shivaji Nagar"},{"sn":"1190","type":"Bunglow","area":"Shivaji nagar","size":"40*60","price":"1.6cr","legal":"Na CTS","direction":"East","additional":"Ground floor 4bhk, ground floor 1bhk 4 flats on first floor and 1flat second floor. 50k current rent on going","landmark":"200 meters from dhumale hospital","date":"2026-04-20 00:00:00","type_norm":"Bungalow","price_val":16000000,"price_unit":"total","area_norm":"Shivaji Nagar"},{"sn":"1191","type":"Commercial","area":"Shivaji nagar","size":"G+3","price":null,"legal":null,"direction":null,"additional":"Near petrol pump 5th mail lane","landmark":null,"date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Shivaji Nagar"},{"sn":"1192","type":"Flat","area":"Shivbasav nagar","size":"1850 Sqft","price":"1cr","legal":null,"direction":null,"additional":"3 BHK pent house","landmark":"Near Basaveshwar Bank","date":"2026-11-26 00:00:00","type_norm":"Flat","price_val":10000000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1193","type":"Plot","area":"Shivbasav nagar","size":"30*80","price":"2.20cr","legal":"na cts","direction":"east","additional":"on double road","landmark":"near apollo","date":"2026-04-22 00:00:00","type_norm":"Plot","price_val":22000000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1194","type":"Plot","area":"Shivbasav nagar","size":"41*70","price":"2.35cr","legal":"na layout kjp","direction":"north","additional":null,"landmark":"Behind Apollo","date":"pending","type_norm":"Plot","price_val":23500000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1195","type":"Block Commercial","area":"Shivbasav nagar","size":"192sqft","price":"35L","legal":null,"direction":null,"additional":"ground floor","landmark":"near apollo","date":"2026-04-06 00:00:00","type_norm":"Commercial","price_val":3500000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1196","type":"Flat","area":"Shivbasav nagar","size":"850sqft","price":"35L","legal":null,"direction":null,"additional":"2nd floor 22 years old","landmark":null,"date":"2026-05-12 00:00:00","type_norm":"Flat","price_val":3500000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1197","type":"Bunglow","area":"Shivbasav Nagar","size":"40*60","price":"3cr","legal":"NA Layout CTS","direction":null,"additional":"Duplex, 3yrs","landmark":"Near SBI Bank","date":"pending","type_norm":"Bungalow","price_val":30000000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1198","type":"Bunglow","area":"Shivbasav nagar","size":"40*60","price":"3cr","legal":"na cts","direction":"south","additional":"duplex 3bhk 10 years old","landmark":"near sbi","date":null,"type_norm":"Bungalow","price_val":30000000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1199","type":"Flat","area":"Shivbasav Nagar","size":"2500sqft","price":"1.4cr","legal":null,"direction":"Duplex 3bhk","additional":null,"landmark":null,"date":"2026-04-19 00:00:00","type_norm":"Flat","price_val":14000000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1200","type":"Plot","area":"Shivbasav Nagar","size":"1440 sqft","price":"1.50cr","legal":"Na CTS kjp","direction":"North east corner","additional":null,"landmark":"Sector 3","date":"2026-04-18 00:00:00","type_norm":"Plot","price_val":15000000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1201","type":"Commercial","area":"Shivbasav Nagar","size":"30*45","price":"1.50cr","legal":"Na CTS","direction":"North","additional":null,"landmark":"Veeba hospital","date":"pending","type_norm":"Commercial","price_val":15000000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1202","type":"Plot","area":"Shivbasav Nagar","size":"40*60","price":"1.6cr","legal":"na cts","direction":"east","additional":null,"landmark":"near hotel momos","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":16000000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1203","type":"Plot","area":"Shivbasav nagar","size":"3700 sqft","price":"3.50cr","legal":null,"direction":"North east corner","additional":null,"landmark":"Backside of state bank","date":"pending","type_norm":"Plot","price_val":35000000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1204","type":"plot","area":"shivbasav nagar","size":"40*60","price":"4cr","legal":"na cts","direction":"north","additional":null,"landmark":"near veebha hospital","date":"2026-05-01 00:00:00","type_norm":"Plot","price_val":40000000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1205","type":"flat","area":"Shivbasav nagar","size":"1000sqft","price":"50L","legal":null,"direction":null,"additional":"fully furnished 25k current rent 10 years old","landmark":"NEAR KPTCL HALL","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":5000000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1206","type":"FLAT","area":"SHIVBASAV NAGAR","size":"1000SQFT","price":"55L","legal":null,"direction":null,"additional":"6 YEARS OLD 25K CURRENT RENT","landmark":"DOUBLE ROAD TOUCH","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":5500000,"price_unit":"total","area_norm":"Shivbasav Nagar"},{"sn":"1207","type":"Plot","area":"Shivbasav Nagar","size":"90*120","price":"9500₹ per sqft","legal":"Na cts","direction":"East","additional":null,"landmark":"Service road touch near ajfan store","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":9500,"price_unit":"per_sqft","area_norm":"Shivbasav Nagar"},{"sn":"1208","type":"Commercial","area":"Shivbasav nagar","size":"4300sqft","price":null,"legal":null,"direction":"north","additional":"first floor","landmark":null,"date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Shivbasav Nagar"},{"sn":"1209","type":"block commercial","area":"Shivbasavanagar","size":"650sqft","price":"1.10cr","legal":null,"direction":null,"additional":"1st flokor perfect for clinics","landmark":"near dharmnath circle","date":"pending","type_norm":"Commercial","price_val":11000000,"price_unit":"total","area_norm":"Shivbasavanagar"},{"sn":"1210","type":"block commercial","area":"Shivbasavanagar","size":"400sqft","price":"75L","legal":null,"direction":null,"additional":"15*10 2 blocks for sale or rent 20k rental income","landmark":"near reliance mart","date":"pending","type_norm":"Commercial","price_val":7500000,"price_unit":"total","area_norm":"Shivbasavanagar"},{"sn":"1211","type":"plot","area":"Shivteerth colony","size":"30*40","price":"2900₹ per sqft","legal":"na cts buda approved","direction":null,"additional":null,"landmark":"behind shivteerth near gadde layout near mahantesh nagar","date":"2026-05-16 00:00:00","type_norm":"Plot","price_val":2900,"price_unit":"per_sqft","area_norm":"Shivteerth Colony"},{"sn":"1212","type":"plot","area":"shree nagar","size":"40*60","price":"1.10cr","legal":"na cts","direction":null,"additional":null,"landmark":"in chennama society","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":11000000,"price_unit":"total","area_norm":"Shree Nagar"},{"sn":"1213","type":"Plot with construction","area":"shree nagar","size":"30*40","price":"1.42cr","legal":"na cts","direction":"south east","additional":null,"landmark":"near sai mandir","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":14200000,"price_unit":"total","area_norm":"Shree Nagar"},{"sn":"1214","type":"plot","area":"shree nagar","size":"40*60","price":"1.6cr","legal":"Na cts","direction":"west","additional":null,"landmark":null,"date":"2026-04-26 00:00:00","type_norm":"Plot","price_val":16000000,"price_unit":"total","area_norm":"Shree Nagar"},{"sn":"1215","type":"Flat","area":"Shree nagar","size":"1460 sqft","price":"4700 per sqft","legal":null,"direction":"East","additional":"3 BHK","landmark":"Main road","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":4700,"price_unit":"per_sqft","area_norm":"Shree Nagar"},{"sn":"1216","type":"Flat","area":"Shree nagar","size":"1580 sqft","price":"4700 per sqft","legal":null,"direction":"West","additional":"3 BHK","landmark":"Main road","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":4700,"price_unit":"per_sqft","area_norm":"Shree Nagar"},{"sn":"1217","type":"Plot","area":"Shree Nagar","size":"30*40","price":"75 lakhs","legal":"na cts buda","direction":"north","additional":null,"landmark":"Back side Mahesh College","date":"2026-04-22 00:00:00","type_norm":"Plot","price_val":7500000,"price_unit":"total","area_norm":"Shree Nagar"},{"sn":"1218","type":"Plot","area":"Shree nagar","size":"30*40","price":"80L","legal":"Na cts","direction":"North","additional":"Have to confirm","landmark":"Last bus stop","date":"pending","type_norm":"Plot","price_val":8000000,"price_unit":"total","area_norm":"Shree Nagar"},{"sn":"1219","type":"plot","area":"shree nagar","size":"50*80","price":null,"legal":null,"direction":"north","additional":null,"landmark":"double road","date":"2026-04-11 00:00:00","type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Shree Nagar"},{"sn":"1220","type":"Block Commercial","area":"Shree nagar","size":"700sqft","price":null,"legal":null,"direction":null,"additional":"on ground floor","landmark":"near shree nagar garden","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Shree Nagar"},{"sn":"1221","type":"bunglow","area":"Shree Nagar","size":"40*60","price":"1.30cr","legal":"Na layout cts","direction":"South plot west door","additional":"3bhlk single floor","landmark":"Chennama society","date":"2026-04-13 00:00:00","type_norm":"Bungalow","price_val":13000000,"price_unit":"total","area_norm":"Shree Nagar"},{"sn":"1222","type":"bunglow","area":"Shree Nagar","size":"40*60","price":"1.80cr","legal":"Na CTS","direction":"West","additional":"2 house built in 30*40 each single floor 2bhk houses 12 years old","landmark":"Opp shree Nagar garden road 2nd cross","date":"2026-05-16 00:00:00","type_norm":"Bungalow","price_val":18000000,"price_unit":"total","area_norm":"Shree Nagar"},{"sn":"1223","type":"plot","area":"shreeenagar","size":"40*60","price":"1.15cr","legal":"na kayout cts","direction":"west","additional":null,"landmark":"in Chennama society","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":11500000,"price_unit":"total","area_norm":"Shreeenagar"},{"sn":"1224","type":"Bunglow","area":"Shreenagar","size":"30*40","price":"80L","legal":"Na layout CTS","direction":"East","additional":"20 years, 2bhk","landmark":"vantmuri colony","date":"2026-04-30 00:00:00","type_norm":"Bungalow","price_val":8000000,"price_unit":"total","area_norm":"Shreenagar"},{"sn":"1225","type":"Commercial","area":"Shreenagar","size":"50*76","price":"3.5cr","legal":"Na CTS","direction":"South east","additional":null,"landmark":"Sai mandir double road","date":null,"type_norm":"Commercial","price_val":35000000,"price_unit":"total","area_norm":"Shreenagar"},{"sn":"1226","type":"Commercial","area":"Shreenagar","size":"50*80","price":"4.2cr","legal":"Na layout cts","direction":null,"additional":null,"landmark":"On double road","date":"19th dec","type_norm":"Commercial","price_val":42000000,"price_unit":"total","area_norm":"Shreenagar"},{"sn":"1227","type":"Plot","area":"Shreenagar","size":"50*80","price":"4cr","legal":null,"direction":"South","additional":null,"landmark":"Shreenagar double road","date":"pending","type_norm":"Plot","price_val":40000000,"price_unit":"total","area_norm":"Shreenagar"},{"sn":"1228","type":"Jv","area":"Shreenagar","size":"40*60","price":null,"legal":null,"direction":null,"additional":"50/50 ratio refundable","landmark":"Behind math","date":"19th dec","type_norm":"Jv","price_val":null,"price_unit":null,"area_norm":"Shreenagar"},{"sn":"1229","type":"Jv","area":"Shreenagar","size":"40*60","price":null,"legal":null,"direction":"West","additional":null,"landmark":"Near Shree Nagar garden","date":"pending","type_norm":"Jv","price_val":null,"price_unit":null,"area_norm":"Shreenagar"},{"sn":"1230","type":"Bunglow","area":"Siddeshwar Nagar","size":"30*65","price":"1.15cr","legal":"Corporation","direction":null,"additional":"5 Yrs 2bhk+2bhl+1bhk","landmark":"near bauxite road sai mandir","date":"2026-02-27 00:00:00","type_norm":"Bungalow","price_val":11500000,"price_unit":"total","area_norm":"Siddeshwar Nagar"},{"sn":"1231","type":"Bunglow","area":"Siddeshwar nagar","size":"50*60","price":"1.15cr","legal":"na layout","direction":null,"additional":"4 years old 2bhk","landmark":"near bauxite road sai mandir","date":"2026-02-28 00:00:00","type_norm":"Bungalow","price_val":11500000,"price_unit":"total","area_norm":"Siddeshwar Nagar"},{"sn":"1232","type":"Plot","area":"Siddeshwar nagar","size":"2350 sqft","price":"63 lakhs","legal":"Panchayat, B khata","direction":"East","additional":null,"landmark":"Bouxite road","date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":6300000,"price_unit":"total","area_norm":"Siddeshwar Nagar"},{"sn":"1233","type":"Commercial","area":"station road","size":"25*90","price":"3.5cr","legal":null,"direction":null,"additional":"g+2 10 years 2 flooor commercial and second floor 2bhk 2 flats","landmark":null,"date":"2026-05-12 00:00:00","type_norm":"Commercial","price_val":35000000,"price_unit":"total","area_norm":"Station Road"},{"sn":"1234","type":"Bunglow","area":"subhash nagar","size":"27*20","price":"42L","legal":"na cts","direction":null,"additional":"2 floor 1bhk+1bhk 14 years old","landmark":null,"date":"2026-05-14 00:00:00","type_norm":"Bungalow","price_val":4200000,"price_unit":"total","area_norm":"Subhash Nagar"},{"sn":"1235","type":"Plot","area":"Sulga","size":"30*57","price":"28L","legal":"Panchayat na","direction":"East","additional":null,"landmark":"Near church","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":2800000,"price_unit":"total","area_norm":"Sulga"},{"sn":"1236","type":"Plot","area":"Tarihal road","size":"16 gunta","price":"4L per gunta","legal":null,"direction":null,"additional":null,"landmark":"yarmal road","date":"2026-02-26 00:00:00","type_norm":"Plot","price_val":400000,"price_unit":"per_gunta","area_norm":"Tarihal Road"},{"sn":"1237","type":"plot","area":"teachers colony","size":"30*40","price":"60L","legal":"Na cts","direction":null,"additional":null,"landmark":"near by 1st cross chaitanya school","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Teachers Colony"},{"sn":"1238","type":"Flat","area":"Tilakwadi","size":"1500sqft","price":"1.25cr","legal":null,"direction":null,"additional":"4th floor, ready to move in","landmark":"Somvarpeth","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":12500000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1239","type":"Flat","area":"Tilakwadi","size":"1750sqft","price":"1.40cr","legal":null,"direction":null,"additional":"1st floor, ready to move in","landmark":"Somvarpeth","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":14000000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1240","type":"Flat","area":"Tilakwadi","size":"3bhk","price":"1.45cr","legal":null,"direction":null,"additional":"Fully Furnished madhukamal eternia","landmark":"In Mangalwar Peth","date":"pending","type_norm":"Flat","price_val":14500000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1241","type":"Flat","area":"Tilakwadi","size":"2900sqft","price":"1.50cr","legal":null,"direction":null,"additional":"4bhk 2900sqft semi furnished 6th floor penthouse 7 years old","landmark":"near khau katta","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":15000000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1242","type":"plot","area":"Tilakwadi","size":"40*105","price":"1.65cr","legal":"na cts","direction":"north","additional":null,"landmark":"near maratha mandir, in indraprastha nagar","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":16500000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1243","type":"block commercial","area":"tilakwadi","size":"1073sqft","price":"12k per sqft","legal":null,"direction":null,"additional":"ground floor 8 years old 25k current rent not on main road","landmark":"near reliance bhaji market","date":"2026-05-12 00:00:00","type_norm":"Commercial","price_val":12000,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1244","type":"Block commercial","area":"Tilakwadi","size":"Customizable upto 3000 sqft","price":"12k per sqft","legal":null,"direction":null,"additional":"Located on ground floor near","landmark":"Jain college","date":"3rd nov","type_norm":"Commercial","price_val":12000,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1245","type":"Flat","area":"tilakwadi","size":"1475sqft","price":"1cr","legal":null,"direction":null,"additional":"3bhk fully furnished","landmark":"near lele ground","date":"2026-05-11 00:00:00","type_norm":"Flat","price_val":10000000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1246","type":"Flat","area":"Tilakwadi","size":"3700sqft","price":"2.60cr","legal":null,"direction":null,"additional":"3bhk penthouse with appliances wardrobe bed, brand new","landmark":null,"date":null,"type_norm":"Flat","price_val":26000000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1247","type":"Flat","area":"Tilakwadi","size":"920 sqft to 1160sqft","price":"35L","legal":null,"direction":null,"additional":"Penthouse 1bhk","landmark":null,"date":"2026-05-13 00:00:00","type_norm":"Flat","price_val":3500000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1248","type":"Jv","area":"Tilakwadi","size":"14 gunta","price":"40/60 ratio","legal":"Na cts","direction":null,"additional":null,"landmark":"Near panjurli","date":null,"type_norm":"Jv","price_val":40,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1249","type":"Flat","area":"Tilakwadi","size":"2,3bhk","price":"4000 per sqft","legal":null,"direction":null,"additional":"all floors available","landmark":"in godse nagar","date":"2026-05-15 00:00:00","type_norm":"Flat","price_val":4000,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1250","type":"block commercial","area":"tilakwadi","size":"16*32","price":"42L","legal":null,"direction":null,"additional":null,"landmark":null,"date":null,"type_norm":"Commercial","price_val":4200000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1251","type":"Flat","area":"Tilakwadi","size":"1200sqft","price":"4500 per sqft","legal":"Na CTS","direction":"North","additional":"2bhk flats ground floor parking, only 2 flats per floor","landmark":"near lele ground","date":"2026-04-30 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1252","type":"Flat","area":"Tilakwadi","size":"1675sqft","price":"4500 per sqft","legal":null,"direction":null,"additional":"3bhk first and second available","landmark":"near rasawanti graha","date":"2026-05-12 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1253","type":"Flat","area":"Tilakwadi","size":"1bhk,2bhk","price":"4500rs per sqft","legal":null,"direction":"all","additional":"all options available","landmark":"near lotus hospital","date":"2026-05-12 00:00:00","type_norm":"Flat","price_val":4500,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1254","type":"block Commercial","area":"Tilakwadi","size":"320 sqft","price":"48 lakhs","legal":null,"direction":"South","additional":"Ground floor , shop","landmark":"Somawar peth","date":"2026-04-16 00:00:00","type_norm":"Commercial","price_val":4800000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1255","type":"Flat","area":"Tilakwadi","size":"2bhk , 3bhk","price":"4850 per sqft","legal":null,"direction":"East facing","additional":"3 flat per floor 2bhk 2100sqft to 1100 sqft , 3bhk 2100 sqft","landmark":"3 rd railway gate, near Native Hotel, Gajana Road.","date":"2026-05-11 00:00:00","type_norm":"Flat","price_val":4850,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1256","type":"commercial","area":"Tilakwadi","size":"3 gunta","price":"4cr","legal":"na cts","direction":"north east","additional":"8 years old,3 shop and 3 flats g+3","landmark":"near union bank first railway gate","date":"2026-05-16 00:00:00","type_norm":"Commercial","price_val":40000000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1257","type":"Flat","area":"Tilakwadi","size":"2,3bhk","price":"5000₹ per sqft","legal":null,"direction":null,"additional":"1280sqft for 2bhk 1680sqft and 1780sqft for 3bhk on second and third floor available, 3 flats per floor","landmark":null,"date":"2026-05-11 00:00:00","type_norm":"Flat","price_val":5000,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1258","type":"Flat","area":"tilakwadi","size":"2700sqft","price":"5000₹ per sqft","legal":null,"direction":null,"additional":"Duplex penthouse 3bhk in budhwar Peth tilakwadi","landmark":null,"date":"2026-05-12 00:00:00","type_norm":"Flat","price_val":5000,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1259","type":"Flat","area":"Tilakwadi","size":"950 sqft","price":"50L all inclusive including registration","legal":null,"direction":null,"additional":"950 sqft 2bhk","landmark":"Near Sheetal raswant","date":"2026-05-12 00:00:00","type_norm":"Flat","price_val":5000000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1260","type":"Flat","area":"tilakwadi","size":"1275sqft","price":"5200₹ per sqft","legal":null,"direction":null,"additional":"10 years old 3rd floor semi furnished","landmark":"somvarpeth","date":"2026-04-10 00:00:00","type_norm":"Flat","price_val":5200,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1261","type":"Flat","area":"Tilakwadi","size":"1250 Sqft","price":"55 lakhs","legal":null,"direction":"East","additional":"7 yr's old, 2 BHK 2 nd floor","landmark":"1 st gate","date":"2026-04-17 00:00:00","type_norm":"Flat","price_val":5500000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1262","type":"Plot","area":"Tilakwadi","size":"9 gunta","price":"55Lakh","legal":"Na layout","direction":null,"additional":null,"landmark":"Opp gss Ranade colony","date":"pending","type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1263","type":"Flat","area":"Tilakwadi","size":"1200sqft","price":"56L","legal":null,"direction":"East","additional":"2bhk, 1st","landmark":"near lotus hospital","date":"2026-04-26 00:00:00","type_norm":"Flat","price_val":5600000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1264","type":"Block Commercial","area":"Tilakwadi","size":"700 sqft, 2500sqft","price":"6.5k per sqft","legal":null,"direction":null,"additional":"On ground floor road facing both available","landmark":"In shanti nagar","date":"2026-05-12 00:00:00","type_norm":"Commercial","price_val":6500,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1265","type":"flat","area":"tilakwadi","size":"1250sqft","price":"60L","legal":null,"direction":"north east","additional":"3rd floor with lift and car parking fully furnished, kitchen caibinets wardrobe 10 years flat","landmark":"agarkar road","date":"2026-05-10 00:00:00","type_norm":"Flat","price_val":6000000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1266","type":"Plot","area":"Tilakwadi","size":"16 gunta","price":"60L per gunta","legal":"na cts","direction":"west","additional":null,"landmark":"sv colony","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"per_gunta","area_norm":"Tilakwadi"},{"sn":"1267","type":"Flat","area":"Tilakwadi","size":"1440 sqft","price":"65L","legal":null,"direction":null,"additional":"3bhk","landmark":"Budhwar Peth","date":"2026-02-23 00:00:00","type_norm":"Flat","price_val":6500000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1268","type":"bunglow","area":"tilakwadi","size":"1680sqft","price":"65L","legal":"b khata","direction":"east","additional":"1bhk+2bhk 25 years old","landmark":"near lotus county, mandoli road","date":"2026-05-18 00:00:00","type_norm":"Bungalow","price_val":6500000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1269","type":"Plot","area":"Tilakwadi","size":"30*45","price":"70L","legal":"Na CTS","direction":"North","additional":null,"landmark":"In lotus county","date":"2026-04-24 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1270","type":"Block Commercial","area":"Tilakwadi","size":"1545sqft","price":"8.5k per sqft","legal":"1.32cr","direction":null,"additional":"Ground floor on backside","landmark":"Mangalwar Peth","date":"2026-05-12 00:00:00","type_norm":"Commercial","price_val":8500,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1271","type":"Flat","area":"Tilakwadi","size":"1250sqft","price":"80L","legal":null,"direction":null,"additional":"4 years old 2nd floor fully furnished","landmark":"near lele ground","date":"1st april","type_norm":"Flat","price_val":8000000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1272","type":"plot","area":"tilakwadi","size":"29*98","price":"80L per gunta","legal":"na cts","direction":null,"additional":null,"landmark":"near mahaveer bhavan","date":"2026-04-07 00:00:00","type_norm":"Plot","price_val":8000000,"price_unit":"per_gunta","area_norm":"Tilakwadi"},{"sn":"1273","type":"Plot","area":"Tilakwadi","size":"23*60","price":"85L","legal":"Na cts","direction":"North","additional":null,"landmark":"Shanti Colony","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1274","type":"plot","area":"Tilakwadi","size":"23*60","price":"85L","legal":"Na layout cts","direction":"north","additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":8500000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1275","type":"bunglow","area":"Tilakwadi","size":"20*30","price":"85L","legal":"na layout cts","direction":"north","additional":"ground floor 1 hall and kitchen, first floor 2 master bedrooms second floor one master bedroom","landmark":"in shanti colony mandoli road","date":"pending","type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1276","type":"Block Commercial","area":"Tilakwadi","size":"400sqft","price":"8k to 10k per sqft","legal":null,"direction":null,"additional":"Ground floor","landmark":"Near hotel chancery","date":"2026-05-13 00:00:00","type_norm":"Commercial","price_val":8000,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1277","type":"Flat","area":"Tilakwadi","size":"1760sqft","price":"90L","legal":null,"direction":null,"additional":"3bhk Duplex penthouse","landmark":"Mangalwar Peth","date":null,"type_norm":"Flat","price_val":9000000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1278","type":"Flat","area":"Tilakwadi","size":"1500sqft","price":"95L","legal":null,"direction":null,"additional":"3rd floor , ready to move in","landmark":"Somvarpeth","date":"2026-04-23 00:00:00","type_norm":"Flat","price_val":9500000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1279","type":"plot","area":"tilakwadi","size":"50*30","price":"96L","legal":"na cts","direction":null,"additional":"50 feet width","landmark":"ranade colony","date":"2026-05-02 00:00:00","type_norm":"Plot","price_val":9600000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1280","type":"Bunglow","area":"Tilakwadi","size":"40*60","price":"B khata subregister","legal":"1.60cr","direction":"East","additional":null,"landmark":"Near iscon temple","date":"2026-04-15 00:00:00","type_norm":"Bungalow","price_val":null,"price_unit":null,"area_norm":"Tilakwadi"},{"sn":"1281","type":"Block Commercial","area":"tilakwadi","size":"4600sqft","price":null,"legal":null,"direction":null,"additional":null,"landmark":"near axis bank","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Tilakwadi"},{"sn":"1282","type":"Flat","area":"Tilakwadi","size":"3500rs per sqft","price":null,"legal":null,"direction":null,"additional":"2bhk and 3 bhk available 5 years old building unused flat taken for investment, ground floor parking , vegetarians only","landmark":"near lotus hospital","date":null,"type_norm":"Flat","price_val":null,"price_unit":null,"area_norm":"Tilakwadi"},{"sn":"1283","type":"Flat","area":"Tilakwadi","size":"3bhk","price":"5000","legal":null,"direction":null,"additional":"new penthouse duplex 2700sqft,800sqft terrace included","landmark":"mangalwar peth","date":"2026-05-12 00:00:00","type_norm":"Flat","price_val":5000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1284","type":"Plot","area":"Tilakwadi","size":"35*44","price":"1.05cr","legal":"Na cts","direction":"North","additional":null,"landmark":"Lele ground","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":10500000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1285","type":"Block Commercial","area":"Tilakwadi","size":"1200 and 2400 sqft","price":"12k per sqft","legal":null,"direction":null,"additional":"Ground floor","landmark":"Near lele ground","date":"2026-05-13 00:00:00","type_norm":"Commercial","price_val":12000,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1286","type":"Plot","area":"Tilakwadi","size":"50*80","price":"2.6cr","legal":"Na layout","direction":"South","additional":null,"landmark":"Near congress well","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":26000000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1287","type":"Flat","area":"Tilakwadi","size":"1800sqft","price":"5000 per sqft","legal":null,"direction":null,"additional":"3bhk","landmark":"near by 7th cross","date":"2026-05-15 00:00:00","type_norm":"Flat","price_val":5000,"price_unit":"per_sqft","area_norm":"Tilakwadi"},{"sn":"1288","type":"Plot","area":"Tilakwadi","size":"61 gunta","price":"50L per gunta total 30.5cr","legal":"Na cts","direction":"West","additional":null,"landmark":"Near 3rd railway gate","date":"2026-04-15 00:00:00","type_norm":"Plot","price_val":5000000,"price_unit":"per_gunta","area_norm":"Tilakwadi"},{"sn":"1289","type":"Plot","area":"Tilakwadi","size":"75*400","price":"5L per gunta","legal":"Na layout cts","direction":"South","additional":null,"landmark":"Near maratha mandir marriage hall","date":null,"type_norm":"Plot","price_val":500000,"price_unit":"per_gunta","area_norm":"Tilakwadi"},{"sn":"1290","type":"Bunglow","area":"Tilakwadi","size":"18*73","price":"80L","legal":"Na layout cts","direction":"South","additional":null,"landmark":"Savarkar road","date":"2026-04-26 00:00:00","type_norm":"Bungalow","price_val":8000000,"price_unit":"total","area_norm":"Tilakwadi"},{"sn":"1291","type":"Plot","area":"Tilkawadi","size":"33*44","price":"1.05cr","legal":"Na cts","direction":"North west","additional":null,"landmark":"Roy Road near lele ground","date":"2026-04-16 00:00:00","type_norm":"Plot","price_val":10500000,"price_unit":"total","area_norm":"Tilkawadi"},{"sn":"1292","type":"Flat","area":"Tilkwadi","size":"1100sqft","price":"40L","legal":null,"direction":null,"additional":"2bhk 8 years old","landmark":"Near Sheetal raswanti grah","date":"2026-04-17 00:00:00","type_norm":"Flat","price_val":4000000,"price_unit":"total","area_norm":"Tilkwadi"},{"sn":"1293","type":"Bunglow","area":"tiranga colony","size":"20*40","price":"42L","legal":"bond","direction":null,"additional":"2bhk 8years old","landmark":null,"date":"2026-05-14 00:00:00","type_norm":"Bungalow","price_val":4200000,"price_unit":"total","area_norm":"Tiranga Colony"},{"sn":"1294","type":"agricultural","area":"uchgav","size":"14 gunta","price":"2.5L per","legal":null,"direction":null,"additional":null,"landmark":"gojga","date":null,"type_norm":"Farmland","price_val":250000,"price_unit":"total","area_norm":"Uchgav"},{"sn":"1295","type":"plot","area":"Udyambag","size":"30x40","price":"35L","legal":"na layout kjp","direction":"south and north available","additional":null,"landmark":"before dnyan prabodhan school","date":"2026-05-15 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Udyambag"},{"sn":"1296","type":"plot","area":"udyambag","size":"35*65","price":"70L","legal":"Bond","direction":"south","additional":null,"landmark":"In mahaveer nagar","date":"2026-05-11 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Udyambag"},{"sn":"1297","type":"Industrial","area":"Udyambag","size":"28*40","price":"70L","legal":"Na layout","direction":"West","additional":"in tiny industrial","landmark":null,"date":null,"type_norm":"Industrial","price_val":7000000,"price_unit":"total","area_norm":"Udyambag"},{"sn":"1298","type":"Plot","area":"Udyambag","size":"9 gunta","price":"8L per gunta","legal":"2026-12-07 00:00:00","direction":null,"additional":null,"landmark":"near sagar godown","date":"2026-04-18 00:00:00","type_norm":"Plot","price_val":800000,"price_unit":"per_gunta","area_norm":"Udyambag"},{"sn":"1299","type":"Industrial","area":"Udyambag","size":"3675sqft","price":"1.30cr","legal":"Kiadb plot","direction":"West","additional":null,"landmark":"Yeshwant casting in Dutch industrial","date":"2026-04-28 00:00:00","type_norm":"Industrial","price_val":13000000,"price_unit":"total","area_norm":"Udyambag"},{"sn":"1300","type":"Industrial","area":"Udyambag","size":"5.5 gunta","price":"25 lakh per gunta","legal":"Na CTS","direction":null,"additional":null,"landmark":"Opp Tata motors","date":"2026-03-05 00:00:00","type_norm":"Industrial","price_val":2500000,"price_unit":"per_gunta","area_norm":"Udyambag"},{"sn":"1301","type":"Industrial","area":"Udyambag","size":"22*77","price":"65 lakhs","legal":"Bond","direction":null,"additional":null,"landmark":"near by khadarwadi road","date":"2026-05-15 00:00:00","type_norm":"Industrial","price_val":6500000,"price_unit":"total","area_norm":"Udyambag"},{"sn":"1302","type":"Industrial","area":"Udyambagh","size":"50*90","price":"36L per","legal":"Na layout","direction":"East-west","additional":null,"landmark":"Mahaveer foundry","date":"pending","type_norm":"Industrial","price_val":3600000,"price_unit":"total","area_norm":"Udyambagh"},{"sn":"1303","type":"Industrial","area":"Udyambagh","size":"35*65","price":"60 lakhs","legal":"Na","direction":"East","additional":null,"landmark":"Behind virat hotel","date":"pending","type_norm":"Industrial","price_val":6000000,"price_unit":"total","area_norm":"Udyambagh"},{"sn":"1304","type":"Commercial","area":"udyambagh","size":"33*33","price":"75L","legal":"b khata","direction":null,"additional":"45 beds g+3","landmark":"near git college","date":"5th april","type_norm":"Commercial","price_val":7500000,"price_unit":"total","area_norm":"Udyambagh"},{"sn":"1305","type":"industrial","area":"udyambagh","size":"42*87","price":null,"legal":null,"direction":"East","additional":null,"landmark":"in dutch indsutrial","date":"2026-04-17 00:00:00","type_norm":"Industrial","price_val":null,"price_unit":null,"area_norm":"Udyambagh"},{"sn":"1306","type":"Industrial","area":"Udyambagh","size":"10,000 sqft .","price":null,"legal":"65 hp current .","direction":null,"additional":null,"landmark":null,"date":"pending","type_norm":"Industrial","price_val":null,"price_unit":null,"area_norm":"Udyambagh"},{"sn":"1307","type":"Commercial","area":"Udyambagh","size":"10 gunta","price":null,"legal":null,"direction":"east","additional":null,"landmark":"near raghavendra hotel","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Udyambagh"},{"sn":"1308","type":"Commercial","area":"Udyambagh","size":"32 gunta","price":null,"legal":null,"direction":null,"additional":null,"landmark":"near shagun garden","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Udyambagh"},{"sn":"1309","type":"Industrial","area":"Udyambagh","size":"100*200","price":null,"legal":null,"direction":"north","additional":null,"landmark":"beside jain college","date":null,"type_norm":"Industrial","price_val":null,"price_unit":null,"area_norm":"Udyambagh"},{"sn":"1310","type":"Industrial","area":"Udyambagh","size":"2000 sqft","price":"72L","legal":"Na","direction":"North","additional":"80H current","landmark":"Near Vega helmets","date":null,"type_norm":"Industrial","price_val":7200000,"price_unit":"total","area_norm":"Udyambagh"},{"sn":"1311","type":"Bunglow","area":"Ujawal nagar","size":null,"price":"30 lakhs","legal":"Bond","direction":null,"additional":"16 yr's old","landmark":null,"date":"2026-11-22 00:00:00","type_norm":"Bungalow","price_val":3000000,"price_unit":"total","area_norm":"Ujawal Nagar"},{"sn":"1312","type":"Plot","area":"Ujwal Nagar","size":"20*40","price":"11L","legal":"Bond","direction":null,"additional":"2 plots side by side","landmark":null,"date":"2026-05-15 00:00:00","type_norm":"Plot","price_val":1100000,"price_unit":"total","area_norm":"Ujwal Nagar"},{"sn":"1313","type":"Plot","area":"Vadagaon","size":"14.5*152","price":"78 Lakhs","legal":"NA CTS","direction":"South","additional":null,"landmark":"Near Pimpale Katta","date":"2026-05-12 00:00:00","type_norm":"Plot","price_val":7800000,"price_unit":"total","area_norm":"Vadagaon"},{"sn":"1314","type":"Plot","area":"Vadgaon","size":"25*140","price":"1.50cr","legal":"na cts","direction":"north and south facing","additional":null,"landmark":"mangai nagar","date":"2026-04-29 00:00:00","type_norm":"Plot","price_val":15000000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1315","type":"Bunglow","area":"vadgaon","size":"40*70","price":"1.60cr","legal":"na cts","direction":"south","additional":null,"landmark":"on angol vadgaon road","date":"2026-05-14 00:00:00","type_norm":"Bungalow","price_val":16000000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1316","type":"Commercial","area":"Vadgaon","size":"23*150","price":"1.70 cr","legal":null,"direction":"East","additional":null,"landmark":"Bazar Galli","date":"2026-05-14 00:00:00","type_norm":"Commercial","price_val":17000000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1317","type":"Bunglow","area":"vadgaon","size":"20x30","price":"16 Lakhs","legal":"bond with pid no","direction":null,"additional":"1room kitchen store room, 9 years old","landmark":"5th cross","date":"2026-05-15 00:00:00","type_norm":"Bungalow","price_val":1600000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1318","type":"plot","area":"vadgaon","size":"37*30","price":"23L","legal":"b khata","direction":"east","additional":null,"landmark":"near annapurnseshwari","date":"4th april","type_norm":"Plot","price_val":2300000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1319","type":"Flat","area":"Vadgaon","size":"850sqft","price":"24L","legal":null,"direction":"East","additional":"1bhk 10 years old, First floor. Two wheeler car parking","landmark":"Vaze galli","date":"2026-04-07 00:00:00","type_norm":"Flat","price_val":2400000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1320","type":"Bunglow","area":"vadgaon","size":"13*36","price":"26L","legal":"Na CTS","direction":"North","additional":"G+1 Ground floor 1RK FF 1BHK GF7years FF 15 years","landmark":"vishnu galli","date":"2026-04-10 00:00:00","type_norm":"Bungalow","price_val":2600000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1321","type":"Plot","area":"Vadgaon","size":"30*40","price":"35L","legal":"Bond","direction":"South","additional":"Plot","landmark":"Anand Nagar","date":"pending","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1322","type":"plot","area":"vadgaon","size":"30*40","price":"36L","legal":"Na","direction":"east corner","additional":null,"landmark":"near by ranazunzar colony","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":3600000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1323","type":"Flat","area":"vadgaon","size":"1305sqft","price":"4000 per sqft","legal":null,"direction":null,"additional":"4 floor","landmark":"Datta galli","date":null,"type_norm":"Flat","price_val":4000,"price_unit":"per_sqft","area_norm":"Vadgaon"},{"sn":"1324","type":"bunglow","area":"vadgaon","size":"540sqft","price":"50L","legal":"bond","direction":null,"additional":"1bhk+1bhk 5 years old","landmark":"nizamiya nagar dhamne road near keb","date":"2026-05-15 00:00:00","type_norm":"Bungalow","price_val":5000000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1325","type":"bunglow","area":"vadgaon","size":"19*50","price":"55L","legal":"bond","direction":"east","additional":"with car parking borewell, 2bhk new","landmark":"in sambhaji nagar","date":"2026-05-02 00:00:00","type_norm":"Bungalow","price_val":5500000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1326","type":"Bunglow","area":"vadgaon","size":"18*40","price":"60L","legal":"na cts","direction":"south","additional":"10 years old","landmark":"nazar camp","date":"2026-04-17 00:00:00","type_norm":"Bungalow","price_val":6000000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1327","type":"Plot","area":"Vadgaon","size":"15.5x100","price":"62 L","legal":"NA CTS","direction":"North","additional":"prime location","landmark":"vaze galli","date":"2026-04-17 00:00:00","type_norm":"Plot","price_val":6200000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1328","type":"Flat","area":"Vadgaon","size":"1380-1100-1040","price":null,"legal":null,"direction":null,"additional":"All 2bhk flats","landmark":"First cross","date":null,"type_norm":"Flat","price_val":null,"price_unit":null,"area_norm":"Vadgaon"},{"sn":"1329","type":"Flat","area":"Vadgaon","size":"650 sqft","price":"23L","legal":null,"direction":null,"additional":"9 years old 1bhk flat","landmark":"Sambhaji Nagar near wellness forever","date":"pending","type_norm":"Flat","price_val":2300000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1330","type":"Plot","area":"Vadgaon","size":"30*40","price":"45L","legal":"Na cts kjp","direction":"North","additional":null,"landmark":"Near Yellur kle","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":4500000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1331","type":"Plot","area":"Vadgaon","size":"33*58","price":"58L","legal":"B khata subregister","direction":"West","additional":null,"landmark":"Near annapurneshwari temple","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":5800000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1332","type":"Bunglow","area":"Vadgaon","size":"29*35","price":"85L","legal":"Bond","direction":"East","additional":"Ground floor weaving matching, first floor, second floor 2 rooms, 3 years,","landmark":null,"date":"2026-04-04 00:00:00","type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1333","type":"Bunglow","area":"Vadgaon","size":"20*75","price":"90L","legal":"Na CTS","direction":"North","additional":"Front Duplex 3bhk, backside 5 blocks currently rented at 30k 10 years old","landmark":"Nazar camp first cross","date":"2026-04-16 00:00:00","type_norm":"Bungalow","price_val":9000000,"price_unit":"total","area_norm":"Vadgaon"},{"sn":"1334","type":"plot","area":"vaibhav nagar","size":"40*65","price":"1.25cr","legal":"na cts","direction":null,"additional":null,"landmark":"near by behind santesha motors","date":"2026-05-03 00:00:00","type_norm":"Plot","price_val":12500000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1335","type":"Bunglow","area":"Vaibhav nagar","size":"50*50","price":"1.4cr","legal":"na layout cts","direction":"north east corner","additional":"singlw floor 2 homes, 2bhk, 5 years","landmark":"near church","date":"2026-04-14 00:00:00","type_norm":"Bungalow","price_val":14000000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1336","type":"Plot","area":"Vaibhav nagar","size":"20*40","price":"13.5L","legal":"Bond","direction":"North","additional":null,"landmark":null,"date":"pending","type_norm":"Plot","price_val":1350000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1337","type":"Plot","area":"vaibhav nagar","size":"638sqft","price":"15L","legal":"bond","direction":null,"additional":null,"landmark":"near reliace mall","date":"2026-05-15 00:00:00","type_norm":"Plot","price_val":1500000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1338","type":"bunglow","area":"vaibhav nagar","size":"13*40","price":"37L","legal":"computer utara","direction":"east","additional":"duplex 2bhk","landmark":"near kle well","date":"2026-05-01 00:00:00","type_norm":"Bungalow","price_val":3700000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1339","type":"Plot","area":"Vaibhav Nagar","size":"70x36","price":"40L","legal":"Bond","direction":"East","additional":null,"landmark":"4th cross","date":"2026-02-27 00:00:00","type_norm":"Plot","price_val":4000000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1340","type":"Bunglow","area":"vaibhav nagar","size":"20*40","price":"50L","legal":"na layout","direction":"south","additional":"5 years old, 3bhk duplex","landmark":"first cross","date":"2026-04-29 00:00:00","type_norm":"Bungalow","price_val":5000000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1341","type":"Plot","area":"vaibhav nagar","size":"36*70","price":"50L","legal":"computer utara","direction":null,"additional":null,"landmark":"BEHIND NEXA SHOWROOM","date":null,"type_norm":"Plot","price_val":5000000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1342","type":"Bunglow","area":"Vaibhav nagar","size":"26*40","price":"65L","legal":"Computer utara and subregister","direction":"North","additional":"Duplex 3bhk and 2 common halls dining room and kitchen, 5 years old building","landmark":"Near madni school","date":"2026-04-12 00:00:00","type_norm":"Bungalow","price_val":6500000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1343","type":"Bunglow","area":"Vaibhav nagar","size":"39*40","price":"65L","legal":"Computer utara","direction":"North","additional":null,"landmark":"Near madni school","date":"2026-04-30 00:00:00","type_norm":"Bungalow","price_val":6500000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1344","type":"Bunglow","area":"Vaibhav Nagar","size":"28*40","price":"1.55cr","legal":"Na layout cts","direction":null,"additional":"Duplex bhk possestion in 4 month semi furnished","landmark":"Opp to Nexa showroom","date":"2026-05-14 00:00:00","type_norm":"Bungalow","price_val":15500000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1345","type":"Bunglow","area":"Vaibhav Nagar","size":"28*52","price":"1.55cr","legal":"Na layout cts","direction":null,"additional":"Duplex bhk possestion in 4 month semi furnished","landmark":"Opp to Nexa showroom","date":"2026-05-14 00:00:00","type_norm":"Bungalow","price_val":15500000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1346","type":"Bunglow","area":"Vaibhav Nagar","size":"30*40","price":"1.55cr","legal":"Na layout cts","direction":null,"additional":"Duplex bhk possestion in 4 month semi furnished","landmark":"Opp to Nexa showroom","date":"2026-05-14 00:00:00","type_norm":"Bungalow","price_val":15500000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1347","type":"Plot","area":"Vaibhav Nagar","size":"13*40","price":"10L","legal":"Computer utara subregister","direction":"North","additional":"Near Madani school","landmark":"Near madni school","date":"2026-04-30 00:00:00","type_norm":"Plot","price_val":1000000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1348","type":"Plot","area":"Vaibhav Nagar","size":"20*40","price":"20L","legal":"Computer utara","direction":"West","additional":null,"landmark":"Basav colony behind mezban hall","date":"pending","type_norm":"Plot","price_val":2000000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1349","type":"Bunglow","area":"Vaibhav Nagar","size":"780sqft","price":"50 lakhs","legal":"3bhk","direction":"South","additional":null,"landmark":"Near Bauxite road","date":"2026-05-05 00:00:00","type_norm":"Bungalow","price_val":5000000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1350","type":"Bunglow","area":"Vaibhav Nagar","size":"20*39","price":"56Lakh","legal":null,"direction":"South","additional":"3bhk","landmark":null,"date":null,"type_norm":"Bungalow","price_val":5600000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1351","type":"Plot","area":"Vaibhav Nagar","size":"30*75 (2250sqft)","price":"60 L","legal":"Na CTS","direction":"North","additional":null,"landmark":"Backside kle","date":"2026-04-14 00:00:00","type_norm":"Plot","price_val":6000000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1352","type":"Plot","area":"Vaibhav nagar","size":"3 gunta","price":"65L total","legal":null,"direction":"West","additional":null,"landmark":"Near old church","date":"2026-04-09 00:00:00","type_norm":"Plot","price_val":6500000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1353","type":"Bunglow","area":"Vaibhav Nagar","size":"23*55","price":"80L","legal":"Panchayat na","direction":"North","additional":null,"landmark":"Near Reliance mart","date":"pending","type_norm":"Bungalow","price_val":8000000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1354","type":"Plot","area":"Vaibhav Nagar","size":"35x36","price":"20L","legal":"Bond","direction":"East","additional":null,"landmark":"4th cross","date":"2026-02-27 00:00:00","type_norm":"Plot","price_val":2000000,"price_unit":"total","area_norm":"Vaibhav Nagar"},{"sn":"1355","type":"Bunglow","area":"Vaibhav Nagar / Kalmeshwar nagar","size":"40*60","price":"90L","legal":"Computer utar","direction":"North","additional":"a 2bhk+2bhk 3500sqft 15 years old","landmark":"Behind reliance","date":null,"type_norm":"Bungalow","price_val":9000000,"price_unit":"total","area_norm":"Vaibhav Nagar / Kalmeshwar Nagar"},{"sn":"1356","type":"Bunglow","area":"Vantmuri colony","size":"30*40","price":"1.15cr","legal":"Na CTS","direction":"East","additional":"G+2 2bhk each floor rental income home","landmark":"10 years old","date":null,"type_norm":"Bungalow","price_val":11500000,"price_unit":"total","area_norm":"Vantmuri Colony"},{"sn":"1357","type":"Plot","area":"Veerbhadra nagar","size":"35*30","price":"63L","legal":"Na CTS","direction":"Southeast","additional":"Semi commercial","landmark":"Veerbhadranagar first cross","date":"pending","type_norm":"Plot","price_val":6300000,"price_unit":"total","area_norm":"Veerbhadra Nagar"},{"sn":"1358","type":"bunglow","area":"veerbhadra nagar","size":"1146sqft","price":"65L","legal":"b khata","direction":"east","additional":"single floor 2bhk 4 years","landmark":null,"date":"2026-05-16 00:00:00","type_norm":"Bungalow","price_val":6500000,"price_unit":"total","area_norm":"Veerbhadra Nagar"},{"sn":"1359","type":"Bunglow","area":"Veerbhadra nagar","size":"30*40","price":"76L","legal":"Non na, subregister","direction":null,"additional":"2bhk+2bhk","landmark":"7th cross","date":"2026-04-12 00:00:00","type_norm":"Bungalow","price_val":7600000,"price_unit":"total","area_norm":"Veerbhadra Nagar"},{"sn":"1360","type":"Plot","area":"Veerbhadra nagar","size":"30*60","price":"70L","legal":"Na layout","direction":"South","additional":null,"landmark":"1st cross near New life hospital","date":"2026-04-14 00:00:00","type_norm":"Plot","price_val":7000000,"price_unit":"total","area_norm":"Veerbhadra Nagar"},{"sn":"1361","type":"Bunglow","area":"Veerbhadra nagar","size":"20*60","price":null,"legal":"Subregister","direction":null,"additional":"Single floor 2bhk newly built","landmark":"7th cross","date":"pending","type_norm":"Bungalow","price_val":null,"price_unit":null,"area_norm":"Veerbhadra Nagar"},{"sn":"1362","type":"Bunglow","area":"Veerbhadranagar","size":"15x60","price":"65L","legal":"na cts","direction":"South","additional":"2bhk+1bhk+1rk Renovated newly 28 years old","landmark":"4th cross","date":"2026-04-14 00:00:00","type_norm":"Bungalow","price_val":6500000,"price_unit":"total","area_norm":"Veerbhadranagar"},{"sn":"1363","type":"Bunglow","area":"Veerbhadranagar","size":"30*60","price":"65L","legal":"Na layout","direction":"East","additional":"2bhk single floor 12 years old .","landmark":"Near life hospital","date":"pending","type_norm":"Bungalow","price_val":6500000,"price_unit":"total","area_norm":"Veerbhadranagar"},{"sn":"1364","type":"Commercial","area":"Vidhan Soudh","size":"74*120","price":"2.5 cr.","legal":null,"direction":null,"additional":null,"landmark":null,"date":"2026-11-28 00:00:00","type_norm":"Commercial","price_val":25000000,"price_unit":"total","area_norm":"Vidhan Soudh"},{"sn":"1365","type":"Plot","area":"Vidya nagar","size":"30*40","price":"52 lakhs","legal":"Buda laypot","direction":"South","additional":"2 nd cross, near madjid","landmark":null,"date":"2026-04-23 00:00:00","type_norm":"Plot","price_val":5200000,"price_unit":"total","area_norm":"Vidya Nagar"},{"sn":"1366","type":"Plot","area":"Vidya nagar","size":"40*60","price":"1.4cr","legal":"Na CTS","direction":"West","additional":null,"landmark":null,"date":null,"type_norm":"Plot","price_val":14000000,"price_unit":"total","area_norm":"Vidya Nagar"},{"sn":"1367","type":"Plot","area":"Vidyanagar","size":"58 gunta","price":null,"legal":null,"direction":null,"additional":null,"landmark":"near bauxite road","date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Vidyanagar"},{"sn":"1368","type":"Plot","area":"Vidyanagar","size":"40*60","price":"1.40cr","legal":"Na layout cts","direction":"East","additional":null,"landmark":"First line near Bauxite road","date":null,"type_norm":"Plot","price_val":14000000,"price_unit":"total","area_norm":"Vidyanagar"},{"sn":"1369","type":"Plot","area":"Vidyanagar","size":"30*40","price":"45 lakhs","legal":"Na kjp panchya ta","direction":"East and west available","additional":null,"landmark":null,"date":null,"type_norm":"Plot","price_val":4500000,"price_unit":"total","area_norm":"Vidyanagar"},{"sn":"1370","type":"Plot","area":"Vidyanagar","size":"30*40","price":"45L","legal":"Na layout cts","direction":"West","additional":null,"landmark":"Irrigation colony, behind Vidyanagar keb station","date":"pending","type_norm":"Plot","price_val":4500000,"price_unit":"total","area_norm":"Vidyanagar"},{"sn":"1371","type":"bunglow","area":"vijay nagar","size":"30*50","price":"1.10cr","legal":"na kjp","direction":"north","additional":"3bhk+3bhk 10 years old 10k current rent","landmark":"athavadkar layout","date":"4th april","type_norm":"Bungalow","price_val":11000000,"price_unit":"total","area_norm":"Vijay Nagar"},{"sn":"1372","type":"Commercial","area":"vijay nagar","size":"1500sqft","price":"70L","legal":"Na CTS","direction":"south","additional":"ground floor commercial","landmark":"near sai mandir","date":"2026-04-06 00:00:00","type_norm":"Commercial","price_val":7000000,"price_unit":"total","area_norm":"Vijay Nagar"},{"sn":"1373","type":"bunglow","area":"Vijay nagar","size":"30*40","price":"95L","legal":"na cts","direction":"east","additional":"3bhk duplex","landmark":"rakshak colony","date":"2026-04-26 00:00:00","type_norm":"Bungalow","price_val":9500000,"price_unit":"total","area_norm":"Vijay Nagar"},{"sn":"1374","type":"Bunglow","area":"Vijay Nagar","size":"30*50","price":"1cr","legal":"Na layout kjp","direction":null,"additional":"Duplex 3bhk","landmark":"In athwadkar layout","date":"2026-03-17 00:00:00","type_norm":"Bungalow","price_val":10000000,"price_unit":"total","area_norm":"Vijay Nagar"},{"sn":"1375","type":"Bunglow","area":"Vijay Nagar","size":"18*43 (800sqft)","price":"85L","legal":"Na panchayat","direction":"East","additional":"2019 construction 3bhk 3bhk hom","landmark":null,"date":"pending","type_norm":"Bungalow","price_val":8500000,"price_unit":"total","area_norm":"Vijay Nagar"},{"sn":"1376","type":"Bunglow","area":"Vijaynagar","size":"38*50","price":"98L","legal":"Na layout","direction":"South","additional":"3bhk 20 year sold","landmark":"Shivgeri temple","date":"2026-05-11 00:00:00","type_norm":"Bungalow","price_val":9800000,"price_unit":"total","area_norm":"Vijaynagar"},{"sn":"1377","type":"plot","area":"vinayak nagar","size":"40*60","price":"1.75cr","legal":"na cts buda","direction":"north","additional":null,"landmark":"behind more","date":"2026-04-07 00:00:00","type_norm":"Plot","price_val":17500000,"price_unit":"total","area_norm":"Vinayak Nagar"},{"sn":"1378","type":"Bunglow","area":"vinayak nagar","size":"20*30","price":"50L","legal":"na cts buda","direction":"south east","additional":"3bhk duplex 12 years old","landmark":"near by pipeline","date":"2026-05-16 00:00:00","type_norm":"Bungalow","price_val":5000000,"price_unit":"total","area_norm":"Vinayak Nagar"},{"sn":"1379","type":"Bunglow","area":"Vinayak nagar","size":"30*40","price":"1.25cr","legal":"Na cts buda plot","direction":"East","additional":"Duplex 3 bhk 5 years old","landmark":null,"date":"have to confirm date","type_norm":"Bungalow","price_val":12500000,"price_unit":"total","area_norm":"Vinayak Nagar"},{"sn":"1380","type":"Industrial","area":"Waghavde","size":"2 acres","price":"5.6cr","legal":"Industrial na","direction":null,"additional":"Open land,","landmark":null,"date":null,"type_norm":"Industrial","price_val":56000000,"price_unit":"total","area_norm":"Waghavde"},{"sn":"1381","type":"Industrial","area":"Waghavde","size":"15*24, 18*30m","price":null,"legal":null,"direction":null,"additional":"Possestion by 2026","landmark":null,"date":"2026-04-25 00:00:00","type_norm":"Industrial","price_val":null,"price_unit":null,"area_norm":"Waghavde"},{"sn":"1382","type":"Industrial","area":"Waghawade","size":"1 acre 34 gunta","price":"3. 5 lakh per gunta","legal":null,"direction":null,"additional":"Industrial","landmark":null,"date":null,"type_norm":"Industrial","price_val":3,"price_unit":"per_gunta","area_norm":"Waghawade"},{"sn":"1383","type":"plot","area":"watve colony","size":"30*40","price":"30L","legal":"na layout","direction":"south","additional":null,"landmark":"near by hanguot hotel","date":"2026-05-12 00:00:00","type_norm":"Plot","price_val":3000000,"price_unit":"total","area_norm":"Watve Colony"},{"sn":"1384","type":"plot","area":"watve colony","size":"30*40","price":"30L","legal":"na layout","direction":"south","additional":null,"landmark":"near by hanguot hotel","date":"2026-05-12 00:00:00","type_norm":"Plot","price_val":3000000,"price_unit":"total","area_norm":"Watve Colony"},{"sn":"1385","type":"Plot","area":"watve colony","size":"30*40","price":"35L","legal":"na layout","direction":"south east","additional":null,"landmark":"near vaishnavi colony","date":"2026-04-25 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Watve Colony"},{"sn":"1386","type":"Plot","area":"watve colony","size":"30*40","price":"35L","legal":"na layout","direction":"north west corner","additional":null,"landmark":"near vaishnavi colony","date":"2026-04-25 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Watve Colony"},{"sn":"1387","type":"Plot","area":"Watve Colony","size":"50*70","price":"90L","legal":"na panchyat","direction":"south","additional":"loan facility available through nationalized bank","landmark":"near hangout hotel mandoliroad","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":9000000,"price_unit":"total","area_norm":"Watve Colony"},{"sn":"1388","type":"Plot","area":"Watve Colony","size":"50*80","price":"90L","legal":"na panchyat","direction":"south","additional":"loan facility available through nationalized bank","landmark":"near hangout hotel mandoliroad","date":"2026-05-14 00:00:00","type_norm":"Plot","price_val":9000000,"price_unit":"total","area_norm":"Watve Colony"},{"sn":"1389","type":"Plot","area":"watve estate","size":"30*40","price":"35L","legal":"na panchayat","direction":"south east corner","additional":null,"landmark":"near by vaishnavi Enclap","date":"2026-04-25 00:00:00","type_norm":"Plot","price_val":3500000,"price_unit":"total","area_norm":"Watve Estate"},{"sn":"1390","type":"commercial","area":"Yellu main road","size":"15x40","price":null,"legal":null,"direction":null,"additional":null,"landmark":"main road","date":null,"type_norm":"Commercial","price_val":null,"price_unit":null,"area_norm":"Yellu Main Road"},{"sn":"1391","type":"Plot","area":"Yellur","size":"30x40","price":"15.5L","legal":"Panchayat city","direction":"1350 per sqf","additional":"all","landmark":"na layout KGP","date":"pending","type_norm":"Plot","price_val":1550000,"price_unit":"total","area_norm":"Yellur"},{"sn":"1392","type":"Bunglow","area":"Yellur main road","size":"25*45","price":"36L","legal":"Bond","direction":"North","additional":"2bhk","landmark":"Near kle","date":"2026-05-09 00:00:00","type_norm":"Bungalow","price_val":3600000,"price_unit":"total","area_norm":"Yellur Main Road"},{"sn":"1393","type":"Plotable","area":"Yellur road","size":"1 acre 4 gunta","price":"20L per gunta","legal":"Plotable","direction":null,"additional":null,"landmark":"Near yellur kle","date":"2026-04-17 00:00:00","type_norm":"Plotable Land","price_val":2000000,"price_unit":"per_gunta","area_norm":"Yellur Road"},{"sn":"1394","type":"Plot","area":"Yellur road","size":"20*33","price":"22L","legal":"bond with pid","direction":"North","additional":"3 plots side by side","landmark":"Ganesh colony","date":"pending","type_norm":"Plot","price_val":2200000,"price_unit":"total","area_norm":"Yellur Road"},{"sn":"1395","type":"Plot","area":"Yellur road","size":"30*46.5","price":"55L","legal":"na cts","direction":"south","additional":null,"landmark":"near annapurneshwari temple","date":"2026-04-22 00:00:00","type_norm":"Plot","price_val":5500000,"price_unit":"total","area_norm":"Yellur Road"},{"sn":"1396","type":"Commercial","area":"Yellur road","size":"10 gunta","price":"1.20cr","legal":"Agricultural land","direction":"East","additional":null,"landmark":"500 meters from yellur","date":"2026-04-16 00:00:00","type_norm":"Commercial","price_val":12000000,"price_unit":"total","area_norm":"Yellur Road"},{"sn":"1397","type":"Plot","area":"Yellur road","size":"22.5*40","price":"2900₹ per sqft","legal":"Bond","direction":"North","additional":null,"landmark":"Near annapurbeshwari karyalaya","date":null,"type_norm":"Plot","price_val":2900,"price_unit":"per_sqft","area_norm":"Yellur Road"},{"sn":"1398","type":"Plot","area":"Yellur road","size":"30*40","price":"45L","legal":"B khata","direction":null,"additional":null,"landmark":"Near annapurneshwari mandir","date":"2026-04-04 00:00:00","type_norm":"Plot","price_val":4500000,"price_unit":"total","area_norm":"Yellur Road"},{"sn":"1399","type":"Plot","area":"Yellur Vadgaon main road","size":"22*54","price":null,"legal":null,"direction":"East","additional":null,"landmark":"Near jyoti rice mill","date":null,"type_norm":"Plot","price_val":null,"price_unit":null,"area_norm":"Yellur Vadgaon Main Road"},{"sn":"1400","type":"Plotable","area":"Zhadshapaur","size":"57L","price":"4.5L per gunta","legal":null,"direction":null,"additional":"Paver road till road.","landmark":null,"date":null,"type_norm":"Plotable Land","price_val":450000,"price_unit":"per_gunta","area_norm":"Zhadshapaur"}]`);
const catBung = "/assets/cat-bungalow-CfuQ3nXs.jpg";
const catPlot = "/assets/cat-plot-CRxqV9DD.jpg";
const catFlat = "/assets/cat-flat-QOkkgQY_.jpg";
const catComm = "/assets/cat-commercial-CxP5xRyK.jpg";
const hero = "/assets/hero-belagavi-D5TanSx-.jpg";
const listings = raw;
function listingId(l, i) {
  return `${i}-${(l.type_norm || "x").toLowerCase().replace(/\s+/g, "-")}-${(l.area_norm || "x").toLowerCase().replace(/\s+/g, "-")}`;
}
function formatPrice(l) {
  if (!l.price) return "Price on request";
  return l.price.replace(/\s+/g, " ").trim();
}
const allAreas = Array.from(new Set(listings.map((l) => l.area_norm).filter(Boolean))).sort();
const allTypes = Array.from(new Set(listings.map((l) => l.type_norm).filter(Boolean))).sort();
function areaCounts() {
  const m = /* @__PURE__ */ new Map();
  listings.forEach((l) => m.set(l.area_norm, (m.get(l.area_norm) || 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}
function typeCounts() {
  const m = /* @__PURE__ */ new Map();
  listings.forEach((l) => m.set(l.type_norm, (m.get(l.type_norm) || 0) + 1));
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}
function imageForType(type) {
  const t = (type || "").toLowerCase();
  if (t.includes("bungalow") || t.includes("house") || t.includes("villa") || t.includes("row")) return catBung;
  if (t.includes("flat") || t.includes("apartment")) return catFlat;
  if (t.includes("commercial") || t.includes("shop") || t.includes("office") || t.includes("godown")) return catComm;
  if (t.includes("plot") || t.includes("land") || t.includes("farm") || t.includes("agri")) return catPlot;
  return hero;
}
const PRICE_BUCKETS = [
  { label: "₹5 L", value: 5e5 },
  { label: "₹10 L", value: 1e6 },
  { label: "₹25 L", value: 25e5 },
  { label: "₹50 L", value: 5e6 },
  { label: "₹1 Cr", value: 1e7 },
  { label: "₹2 Cr", value: 2e7 },
  { label: "₹5 Cr", value: 5e7 },
  { label: "₹10 Cr", value: 1e8 }
];
const $$splitComponentImporter = () => import("./listings._id-DRToO_R3.js");
const $$splitNotFoundComponentImporter = () => import("./listings._id-B4ZHm8v2.js");
const Route2 = createFileRoute("/listings/$id")({
  loader: ({
    params
  }) => {
    const idx = listings.findIndex((l, i) => listingId(l, i) === params.id);
    if (idx === -1) throw notFound();
    return {
      idx,
      l: listings[idx]
    };
  },
  head: ({
    loaderData
  }) => ({
    meta: loaderData ? [{
      title: `${loaderData.l.type_norm} in ${loaderData.l.area_norm} — Belagavi Estates`
    }, {
      name: "description",
      content: `${loaderData.l.type_norm} · ${loaderData.l.size ?? ""} · ${formatPrice(loaderData.l)}. ${loaderData.l.landmark ?? ""}`.slice(0, 160)
    }] : []
  }),
  notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
  component: lazyRouteComponent($$splitComponentImporter, "component")
});
const SitemapDotxmlRoute = Route$6.update({
  id: "/sitemap.xml",
  path: "/sitemap.xml",
  getParentRoute: () => Route$7
});
const ListingsRoute = Route$5.update({
  id: "/listings",
  path: "/listings",
  getParentRoute: () => Route$7
});
const ContactRoute = Route$4.update({
  id: "/contact",
  path: "/contact",
  getParentRoute: () => Route$7
});
const AreasRoute = Route$3.update({
  id: "/areas",
  path: "/areas",
  getParentRoute: () => Route$7
});
const AboutRoute = Route$2.update({
  id: "/about",
  path: "/about",
  getParentRoute: () => Route$7
});
const IndexRoute = Route$1.update({
  id: "/",
  path: "/",
  getParentRoute: () => Route$7
});
const ListingsIdRoute = Route2.update({
  id: "/$id",
  path: "/$id",
  getParentRoute: () => ListingsRoute
});
const ListingsRouteChildren = {
  ListingsIdRoute
};
const ListingsRouteWithChildren = ListingsRoute._addFileChildren(
  ListingsRouteChildren
);
const rootRouteChildren = {
  IndexRoute,
  AboutRoute,
  AreasRoute,
  ContactRoute,
  ListingsRoute: ListingsRouteWithChildren,
  SitemapDotxmlRoute
};
const routeTree = Route$7._addFileChildren(rootRouteChildren)._addFileTypes();
const getRouter = () => {
  const queryClient = new QueryClient();
  const router2 = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0
  });
  return router2;
};
const router = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  getRouter
}, Symbol.toStringTag, { value: "Module" }));
export {
  Link as L,
  PRICE_BUCKETS as P,
  Route$5 as R,
  Route2 as a,
  allAreas as b,
  allTypes as c,
  areaCounts as d,
  catBung as e,
  catComm as f,
  catFlat as g,
  catPlot as h,
  formatPrice as i,
  hero as j,
  imageForType as k,
  listingId as l,
  listings as m,
  router as r,
  typeCounts as t
};
