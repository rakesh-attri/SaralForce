# Graph Report - sf-object-creator  (2027-01-01)

## Corpus Check
- 354 files · ~510,386 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .csv 1)

## Summary
- 3905 nodes · 12606 edges · 119 communities (117 shown, 2 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 559 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e7c784e9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- release-sandboxes.js
- deploy.js
- app-tabs.js
- El
- App
- release-deploy.js
- org-logins-ui.js
- useFfSession
- session-state.js
- llm-stream.test.js
- ai.js
- core/org-guide.js
- release-compare.js
- metadata-soap.js
- dev-server.js
- compKey
- SaralForce browser extension
- report-spec.js
- tour-runner.js
- log-profile.js
- zip.js
- apex.js
- tabs/org-guide.js
- background.js
- escapeSoqlString
- core/soql.js
- mock-release.js
- release.js
- omnistudio.js
- metadata-xml.js
- import-related.test.js
- manifest.json
- logs.js
- metadata-new.js
- object-builder-rules.js
- core/access.js
- llm.js
- metadata-views.js
- inspector-panel.js
- release-impact.js
- metadata-quality.js
- ai-builder-ui.js
- soql-complete.js
- handbook-plus.js
- metadata-deploy.js
- metadata-save.js
- metadata-flow-scan.js
- package.json
- ai.js
- release-manual.js
- inspector.js
- tabs/release-history.js
- docs/FEATURES.md
- sharing-compare.js
- handbook.js
- llm-service.js
- metadata-templates.js
- access-data.js
- visual-snapshots.js
- handbook-export.js
- mock-analytics.js
- record-nav-ui.js
- object-creator.js
- fillPendingLogin
- ai-flows.test.js
- org-oauth.js
- ai-usage.js
- ai-mask.js
- package.js
- tabs/metadata.js
- mock-omni.js
- readme-screenshots.js
- with
- org-vault.js
- openSidebar
- import-run.js
- button.js
- showcase.js
- SaralForce Privacy Policy
- export.js
- plan-fields.js
- analytics-api.js
- runAutoLogin
- mock-sandboxes.js
- ai-builder-api.js
- palette.js
- createButton
- copy-react.cjs
- mock-github.js
- mock-access-metadata.js
- mock-flows.js
- ref_node_test
- XML
- core/data-lock.js
- sessionError
- users.js
- import-undo.js
- .deployObject
- ai-flows-ui.js
- import-run.test.js
- list-view.js
- deploy-api.js
- apex-lint.js
- zone-date.js
- ai-fallback.test.js
- import-map.js
- sf-host.js
- mock-import.js
- dashboard.js
- coverage-run.js
- release-state.js
- import.js
- theme.js
- friendly-error.js
- unit/import-undo.test.js
- Verified bugs in v1.6.0
- import-run.test.js
- auto-lock-worker.test.js

## God Nodes (most connected - your core abstractions)
1. `App` - 100 edges
2. `DeployView()` - 73 edges
3. `useFfSession()` - 60 edges
4. `HistoryView()` - 58 edges
5. `confirmDialog()` - 54 edges
6. `escapeSoqlString()` - 52 edges
7. `queryAll()` - 49 edges
8. `safeCopyText()` - 49 edges
9. `downloadText()` - 46 edges
10. `bytesToText()` - 45 edges

## Surprising Connections (you probably didn't know these)
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
- `swap()` --calls--> `toSandboxHosts()`  [EXTRACTED]
  test/unit/sandbox-prod-urls.test.js → addon/core/sandboxes.js
- `MDAPI` --calls--> `textToBytes()`  [EXTRACTED]
  test/unit/source-format-types.test.js → addon/core/zip.js
- `docs/FEATURES.md` --references--> `Getting around (launcher, tool bar, tours)`  [EXTRACTED]
  README.md → docs/FEATURES.md

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (119 total, 2 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.05
Nodes (107): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), backupOrigin(), endpointKind() (+99 more)

### Community 1 - "deploy.js"
Cohesion: 0.04
Nodes (81): ALL_TYPES, allTypes(), arr(), assembleParentFile(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS (+73 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (59): bestTabSetting(), explainTabAccess(), tabAccessReport(), appTabsResolveCurrentUserId(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+51 more)

### Community 3 - "El"
Cohesion: 0.22
Nodes (3): El, el(), item()

### Community 4 - "App"
Cohesion: 0.06
Nodes (5): buildChatEntry(), upsertChat(), escapeSoqlString(), App, isGuestProfile()

### Community 5 - "release-deploy.js"
Cohesion: 0.09
Nodes (48): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+40 more)

### Community 6 - "org-logins-ui.js"
Cohesion: 0.09
Nodes (41): LOCKED, ENV_LABELS, MIN_PIN, pinError(), App(), later(), save(), close() (+33 more)

### Community 7 - "useFfSession"
Cohesion: 0.17
Nodes (36): fmtDateTime(), fmtNum(), fmtSfCell(), kickSfTzFetch(), ffFmtTs(), ApexJobsCard(), AuditCard(), ffAgo() (+28 more)

### Community 8 - "session-state.js"
Cohesion: 0.09
Nodes (53): addHistory(), apiLinks(), byteSize(), changesOrg(), formatXml(), METHODS, normalizePath(), prettyBody() (+45 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (20): usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError(), finishCheck(), GEMINI_DEFAULT_MODEL, GeminiProvider (+12 more)

### Community 10 - "ai.js"
Cohesion: 0.08
Nodes (46): formatSoql(), explainSoql(), _ffApiMode, ffApiModeOf(), ffApiPath(), ffAutoApi(), _ffDescribeCache, ffGetObjects() (+38 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.10
Nodes (43): layoutGraph(), noOverlap(), sizeOf(), wrapText(), anchor(), apexFacts(), areaRanking(), asList() (+35 more)

### Community 12 - "release-compare.js"
Cohesion: 0.10
Nodes (38): permissionHolders(), dependencyGaps(), TYPE_PRESETS, backtrack(), diffLines(), diffStats(), myers(), sideBySide() (+30 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.16
Nodes (31): isSfId(), buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn() (+23 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (55): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, communityRest, contacts (+47 more)

### Community 15 - "compKey"
Cohesion: 0.13
Nodes (21): compKey(), analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX(), NO_NAMED_WHY() (+13 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.06
Nodes (43): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+35 more)

### Community 17 - "report-spec.js"
Cohesion: 0.16
Nodes (25): reportKind, arr(), CHART_FROM_SF, CHART_TYPES, chartRowsFromRun(), chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS (+17 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (34): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+26 more)

### Community 19 - "log-profile.js"
Cohesion: 0.15
Nodes (20): describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms(), normalizeQuery() (+12 more)

### Community 20 - "zip.js"
Cohesion: 0.12
Nodes (29): mergeParentXml(), profileEntryKey(), base64ToBytes(), bytesToBase64(), crc32(), CRC_TABLE, dec, deflateRaw() (+21 more)

### Community 21 - "apex.js"
Cohesion: 0.13
Nodes (30): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+22 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.09
Nodes (46): FLOW_KIND_LABEL, handbookPrompt(), checklistProgress(), businessPrompt(), eli5Batches(), orgGuideBusiness(), orgGuideEli5(), forgetBook() (+38 more)

### Community 23 - "background.js"
Cohesion: 0.11
Nodes (45): autoLockMinutes(), CAPTURE_MESSAGES, captureKey(), checkCapture(), currentCapture(), currentVersion(), dataLock, dropOldUndoCopies() (+37 more)

### Community 24 - "escapeSoqlString"
Cohesion: 0.19
Nodes (25): escapeSoqlString(), COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages() (+17 more)

### Community 25 - "core/soql.js"
Cohesion: 0.17
Nodes (18): applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit(), soqlTopLimit() (+10 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (40): baseObject(), comp(), critRule(), deployResultXml(), deploys, DESCRIBE, describeXml(), env() (+32 more)

### Community 27 - "release.js"
Cohesion: 0.10
Nodes (59): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes(), trustedDate() (+51 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.05
Nodes (98): addPath(), buildModel(), checkSample(), counts(), decodeXml(), diffCsvRows(), diffDataMappers(), diffSummary() (+90 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.15
Nodes (28): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+20 more)

### Community 30 - "import-related.test.js"
Cohesion: 0.19
Nodes (21): ffBuildCollectionsChunk(), expandRelated(), isLookup(), isRelatedKey(), matchFields(), parseRelatedKey(), relatedField(), relatedKey() (+13 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (34): action, default_icon, default_popup, default_title, background, service_worker, type, commands (+26 more)

### Community 32 - "logs.js"
Cohesion: 0.22
Nodes (19): logsAskLlm(), parseApexLog(), fetchPages(), runSoql(), ffDatetimeLocal(), logsCreateTraceFlag(), logsDeleteApexLog(), logsDeleteTraceFlag() (+11 more)

### Community 33 - "metadata-new.js"
Cohesion: 0.10
Nodes (30): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), AURA_INTERFACES, AURA_TEMPLATES, FLOW_KINDS (+22 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.09
Nodes (48): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+40 more)

### Community 35 - "core/access.js"
Cohesion: 0.08
Nodes (54): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml() (+46 more)

### Community 36 - "llm.js"
Cohesion: 0.10
Nodes (38): USAGE_EVENT, abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_MASK_KEY, AI_REUSE_KEY, aiBigLimit(), aiBudget() (+30 more)

### Community 37 - "metadata-views.js"
Cohesion: 0.12
Nodes (47): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+39 more)

### Community 38 - "inspector-panel.js"
Cohesion: 0.14
Nodes (25): INSPECTOR_TABS, InspectorPanel(), SessionBar(), TAB_ROW2, useSfTimeZoneTick(), goToTool(), keepQuery(), onGoToTool() (+17 more)

### Community 39 - "release-impact.js"
Cohesion: 0.13
Nodes (30): codeMentions(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings(), id15(), pct() (+22 more)

### Community 40 - "metadata-quality.js"
Cohesion: 0.16
Nodes (23): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+15 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.06
Nodes (64): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+56 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "handbook-plus.js"
Cohesion: 0.17
Nodes (25): storyText(), An, accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), explainFlexiPage() (+17 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.17
Nodes (23): auraMeta(), classMeta(), compileErrorText(), draftPackage(), draftTestOptions(), esc(), isTest(), PACKAGE_KINDS (+15 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.19
Nodes (24): lintText(), AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), editDraftFromSource(), langForPath() (+16 more)

### Community 46 - "metadata-flow-scan.js"
Cohesion: 0.10
Nodes (37): asList(), CAN_FAIL, countIssues(), ELEMENTS, FLOW_RULES, idsIn(), insideLoop(), issuesText() (+29 more)

### Community 47 - "package.json"
Cohesion: 0.06
Nodes (37): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+29 more)

### Community 48 - "ai.js"
Cohesion: 0.11
Nodes (42): AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly(), expectedPaths() (+34 more)

### Community 49 - "release-manual.js"
Cohesion: 0.21
Nodes (15): detectSteps(), mergeRunbook(), names(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt() (+7 more)

### Community 50 - "inspector.js"
Cohesion: 0.15
Nodes (22): coveringTestClasses(), isSfId(), apiVersion, defaultApiVersion, getMyDomain(), sfConn, useUnmountSignal(), startSalesforceLogin() (+14 more)

### Community 51 - "tabs/release-history.js"
Cohesion: 0.11
Nodes (50): compareCounts(), componentsFromZip(), membersFromKeys(), presetTypes(), splitKey(), typeLabel(), UNDELETABLE_TYPES, DRIFT_LABELS (+42 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.12
Nodes (24): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Metadata draft editor and Check compile, Export (Data API / Bulk API 2.0), Import (+16 more)

### Community 53 - "sharing-compare.js"
Cohesion: 0.19
Nodes (19): ACCESS, buildSharingPageMatrix(), differs(), objOfKey(), SETTING_LABELS, settingLabel(), settingsFromXml(), SHARE_MODEL (+11 more)

### Community 54 - "handbook.js"
Cohesion: 0.14
Nodes (35): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+27 more)

### Community 55 - "llm-service.js"
Cohesion: 0.06
Nodes (45): setShowUsageToast(), openInspectorInNewTab(), GITHUB_ORIGIN, saveGithubConfig(), testGithub(), CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins() (+37 more)

### Community 56 - "metadata-templates.js"
Cohesion: 0.24
Nodes (22): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), auraFiles(), buildDraft(), fieldLabel() (+14 more)

### Community 57 - "access-data.js"
Cohesion: 0.18
Nodes (24): combineAccess(), soqlIdList(), capped(), fieldPermRows(), loadCompareData(), loadPermFieldNames(), loadPermSetList(), loadPermSetsWithPerms() (+16 more)

### Community 58 - "visual-snapshots.js"
Cohesion: 0.13
Nodes (10): [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS, THEMES, files, inspectorDir (+2 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.20
Nodes (19): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+11 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "record-nav-ui.js"
Cohesion: 0.20
Nodes (20): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+12 more)

### Community 62 - "object-creator.js"
Cohesion: 0.06
Nodes (50): CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState(), loadPersistedState() (+42 more)

### Community 63 - "fillPendingLogin"
Cohesion: 0.24
Nodes (14): checkSaveOffer(), endAutoLogin(), fillPendingLogin(), getHostFromUrl(), init(), markAutoLogin(), onLoginHost(), onLoginPath() (+6 more)

### Community 64 - "ai-flows.test.js"
Cohesion: 0.07
Nodes (42): apiNameOf(), compileFlow(), logicOf(), nextWeekday(), RECORD_TRIGGER, SCHEDULE, VAR_DATATYPE, arr() (+34 more)

### Community 65 - "org-oauth.js"
Cohesion: 0.18
Nodes (22): base64url(), buildAuthUrl(), DEFAULT_CLIENT_ID, exchangeCode(), makePkce(), OAUTH_SCOPE, postForm(), postToken() (+14 more)

### Community 66 - "ai-usage.js"
Cohesion: 0.10
Nodes (52): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+44 more)

### Community 67 - "ai-mask.js"
Cohesion: 0.18
Nodes (13): createMask(), mask(), token(), unmask(), unmaskData(), isCard(), MASK_NOTE, PHONES (+5 more)

### Community 68 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 69 - "tabs/metadata.js"
Cohesion: 0.09
Nodes (40): EDITABLE_KINDS, asList(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES, FLOW_TYPES (+32 more)

### Community 70 - "mock-omni.js"
Cohesion: 0.17
Nodes (20): BOOL_TAGS, dataMapperFiles(), dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula() (+12 more)

### Community 71 - "readme-screenshots.js"
Cohesion: 0.15
Nodes (21): click(), clickable(), first(), FROZEN_TIME, main(), measureSpots(), metadataItem(), newPage() (+13 more)

### Community 72 - "with"
Cohesion: 0.10
Nodes (21): runs-on, steps, runs-on, steps, BROWSER_CHANNEL, jobs, browser, check (+13 more)

### Community 73 - "org-vault.js"
Cohesion: 0.13
Nodes (37): takePendingLogin(), AUTOLOGIN_MARK, backfillFingerprints(), captureOffer(), dec, deleteOrg(), enc, envFromLoginHost() (+29 more)

### Community 74 - "openSidebar"
Cohesion: 0.26
Nodes (13): closeOrgLogins(), closeSidebar(), closeUserPopup(), dismissLauncherTip(), fetchUserCard(), onLoginUrl(), openSidebar(), openUserPopup() (+5 more)

### Community 75 - "import-run.js"
Cohesion: 0.17
Nodes (15): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), ffFailChunk(), ffFormatSaveErrors(), ffImportRowNum(), ffMapSaveResults() (+7 more)

### Community 76 - "button.js"
Cohesion: 0.20
Nodes (19): apiFieldKind(), apiNamesToast(), buildApiChip(), buildApiKindChip(), copyApiText(), copyTextPlain(), deepElements(), ensureApiNamesStyle() (+11 more)

### Community 77 - "showcase.js"
Cohesion: 0.15
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "export.js"
Cohesion: 0.12
Nodes (30): sf, ffBulkFetch(), ffBulkIngestClose(), ffBulkIngestCreate(), ffBulkIngestResults(), ffBulkIngestStatus(), ffBulkIngestUpload(), ffBulkJobCancel() (+22 more)

### Community 80 - "plan-fields.js"
Cohesion: 0.30
Nodes (10): describeFieldType(), describeToProposal(), EXISTING_EDITABLE, existingFieldChanges(), fieldDefaults(), fieldDetailSummary(), NEEDS_DETAILS, permissionSetNameFor() (+2 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.12
Nodes (35): activeUsers(), allObjects(), dashboardContext(), describeOf(), folderApply(), folderContext(), groupContext(), listViewContext() (+27 more)

### Community 82 - "runAutoLogin"
Cohesion: 0.29
Nodes (11): buttonLabel(), clickInPage(), findLoginFields(), isVisible(), loaderFailed(), loginErrorText(), runAutoLogin(), setFieldValue() (+3 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "ai-builder-api.js"
Cohesion: 0.06
Nodes (50): groupKind, list(), normalizeGroupSpec(), str(), HANDOFF_KINDS, AREAS, KINDS, API_NAME_RE (+42 more)

### Community 85 - "palette.js"
Cohesion: 0.12
Nodes (28): escapeSosl(), findRecords(), inRecords(), LIMITS, META_KINDS, NAME_FIELDS, norm(), objectActions() (+20 more)

### Community 86 - "createButton"
Cohesion: 0.31
Nodes (10): applyLauncherPos(), clampPx(), createButton(), defaultPx(), freeSpace(), launcherTipSeen(), loadLauncherPos(), makeLauncherDraggable() (+2 more)

### Community 87 - "copy-react.cjs"
Cohesion: 0.25
Nodes (5): addonDir, files, fs, nodeModulesDir, path

### Community 88 - "mock-github.js"
Cohesion: 0.43
Nodes (5): githubState(), mockGithub(), resetGithub(), seed(), sha()

### Community 89 - "mock-access-metadata.js"
Cohesion: 0.43
Nodes (6): accessTables(), iso(), metadataTables(), permissionSetDescribe, PERMS, perms()

### Community 90 - "mock-flows.js"
Cohesion: 0.21
Nodes (9): addFlowDescribes(), flows, flowsLlm(), flowsRest(), pick(), PLANS, sampleOf(), SEEDED_FLOW (+1 more)

### Community 91 - "ref_node_test"
Cohesion: 0.08
Nodes (18): org, byId(), enterPin(), freePort(), loadCsv(), mockOrg(), realExtension(), root (+10 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "core/data-lock.js"
Cohesion: 0.07
Nodes (42): AUTO_LOCK_DEFAULT, AUTO_LOCK_MINUTES, autoLockLabel(), lockDue(), AES, dataLockService(), sessionPair(), isSessionKid() (+34 more)

### Community 95 - "users.js"
Cohesion: 0.22
Nodes (16): escapeSoqlLike(), friendlyCloneError(), INTERNAL_TYPES, isExternalUserType(), usersEnsureDebugLevel(), ffIcon(), ffIsSfId(), ffRecordUrl() (+8 more)

### Community 96 - "import-undo.js"
Cohesion: 0.11
Nodes (32): isSfId(), cleanUndoCopies(), confirmUndo(), createImportUndo(), before(), complete(), discard(), forget() (+24 more)

### Community 97 - ".deployObject"
Cohesion: 0.16
Nodes (7): isDuplicateError(), isRelationshipCollisionError(), matchProfileFullName(), PROFILE_ALIASES, relationshipCollisionName(), isNonTransientDeployError(), sortFieldsForDeploy()

### Community 98 - "ai-flows-ui.js"
Cohesion: 0.10
Nodes (49): addRecent(), AiFlows(), condText(), errText(), FaultTool(), FixIt(), FlowChat(), FlowPicker() (+41 more)

### Community 99 - "import-run.test.js"
Cohesion: 0.40
Nodes (14): ffBuildBulkCsv(), ffDataResultFiles(), createImportRuns(), collect(), finish(), follow(), keepUndo(), patch() (+6 more)

### Community 100 - "list-view.js"
Cohesion: 0.21
Nodes (15): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), listViewXml(), normalizeListViewSpec() (+7 more)

### Community 101 - "deploy-api.js"
Cohesion: 0.16
Nodes (26): chunk(), keepListRow(), reportSessionExpired(), cancelDeploy(), connFor(), ctxFor(), currentOrgConn(), deployStatus() (+18 more)

### Community 102 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 103 - "zone-date.js"
Cohesion: 0.50
Nodes (7): dateInZone(), daysAgoInZone(), offsetAt(), parts(), whenInZone(), zoneMidnight(), now

### Community 104 - "ai-fallback.test.js"
Cohesion: 0.19
Nodes (10): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+2 more)

### Community 105 - "import-map.js"
Cohesion: 0.18
Nodes (15): FF_NUMBER_TYPES, ffIsSfId(), ffMappingProblems(), ffNormalizeImportValue(), ffPlainNumber(), ffPrepareRows(), ffSetsField(), ffValidateImport() (+7 more)

### Community 106 - "sf-host.js"
Cohesion: 0.70
Nodes (3): myDomainLabel(), ORG_SUFFIX, sameOrgDomain()

### Community 108 - "mock-import.js"
Cohesion: 0.30
Nodes (11): body(), csv(), importRest(), jobs, jobState(), newId(), nextStamp(), received (+3 more)

### Community 110 - "dashboard.js"
Cohesion: 0.26
Nodes (11): COMPONENT_TYPES, dashboardApiName(), dashboardKind, dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc() (+3 more)

### Community 112 - "coverage-run.js"
Cohesion: 0.18
Nodes (20): abortableItems(), coverageLineMap(), extractMethodSource(), groupTestResults(), nextPoll(), parseStackTrace(), PENDING, POLL_MAX_EMPTY (+12 more)

### Community 114 - "release-state.js"
Cohesion: 0.11
Nodes (36): byNewest(), deleteBackup(), deleteRelease(), deleteSnapshot(), getSession(), getSnapshot(), importRelease(), listBackups() (+28 more)

### Community 115 - "import.js"
Cohesion: 0.13
Nodes (31): csvEscape(), csvProblemText(), decodeCsvBytes(), guardFormula(), parseCsv(), toCsv(), unguardFormula(), columnsOf() (+23 more)

### Community 116 - "theme.js"
Cohesion: 0.20
Nodes (12): applyTheme(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark(), THEME_KEY (+4 more)

### Community 118 - "friendly-error.js"
Cohesion: 0.70
Nodes (3): cleanDetail(), friendlyError(), RULES

### Community 121 - "unit/import-undo.test.js"
Cohesion: 0.23
Nodes (10): idChecksum(), isCheckedId(), looksLikeId(), plainId(), upsertQueries(), [A, B], fakeOrg(), id18() (+2 more)

### Community 122 - "Verified bugs in v1.6.0"
Cohesion: 0.19
Nodes (14): Getting around (launcher, tool bar, tours), SaralForce v2.0 Discovery Report, Proposed architecture direction, Verified bugs in v1.6.0, Code health findings, Session id leaked to page sessionStorage, SaralForce v2.0 Plan, Decision: no build step, native ES modules (+6 more)

### Community 125 - "import-run.test.js"
Cohesion: 0.24
Nodes (6): bulkSpec(), makeStore(), memoryJournal(), spec(), tick(), until()

### Community 126 - "auto-lock-worker.test.js"
Cohesion: 0.20
Nodes (3): local, now, session

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Decision: no build step, native ES modules`, `Phase 3 UI 2.0 (rescoped)`, `Phase 6 Quality and release` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 766 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `inspector-panel.js` to `ai-fallback.test.js`, `button.js`, `SaralForce browser extension`, `inspector.js`, `background.js`, `llm-service.js`, `object-creator.js`, `manifest.json`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Decision: no build step, native ES modules` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05308924485125858 - nodes in this community are weakly interconnected._
- **Why does `apiVersion` connect `inspector.js` to `release-sandboxes.js`, `app-tabs.js`, `release-deploy.js`, `useFfSession`, `session-state.js`, `ai.js`, `apex.js`, `escapeSoqlString`, `release.js`, `omnistudio.js`, `logs.js`, `metadata-views.js`, `release-impact.js`, `metadata-deploy.js`, `metadata-save.js`, `metadata-flow-scan.js`, `access-data.js`, `record-nav-ui.js`, `object-creator.js`, `tabs/metadata.js`, `export.js`, `analytics-api.js`, `ai-builder-api.js`, `users.js`, `ai-flows-ui.js`, `deploy-api.js`, `coverage-run.js`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.041237113402061855 - nodes in this community are weakly interconnected._
- **Why does `App` connect `App` to `.deployObject`, `metadata-soap.js`, `tour-runner.js`, `theme.js`, `metadata-xml.js`, `object-creator.js`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._