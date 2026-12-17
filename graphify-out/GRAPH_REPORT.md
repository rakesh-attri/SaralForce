# Graph Report - sf-object-creator  (2026-12-16)

## Corpus Check
- 297 files · ~452,109 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .csv 1)

## Summary
- 3368 nodes · 10980 edges · 109 communities (108 shown, 1 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 491 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d716b80d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- release-sandboxes.js
- deploy.js
- app-tabs.js
- object-creator.js
- App
- release-deploy.js
- release-ui.js
- useFfSession
- import.js
- llm-stream.test.js
- tabs/soql.js
- core/org-guide.js
- apex.js
- metadata-soap.js
- dev-server.js
- confirmDialog
- SaralForce browser extension
- report-spec.js
- tour-runner.js
- log-profile.js
- flow-story.js
- llm-service.js
- tabs/org-guide.js
- ai-builder.test.js
- ai-flows-ui.js
- llm.js
- mock-release.js
- release-impact.js
- omnistudio.js
- metadata-xml.js
- ai-usage.js
- manifest.json
- release-manual.js
- metadata-templates.js
- object-builder-rules.js
- tabs/access.js
- El
- metadata-views.js
- tabs/metadata.js
- omni-api.js
- compKey
- ai-builder-ui.js
- soql-complete.js
- handbook-plus.js
- metadata-deploy.js
- metadata-save.js
- llm-service.js
- package.json
- ai.js
- tabs/access.js
- export.js
- release-store.js
- docs/FEATURES.md
- sharing-compare.js
- cmdt-data.js
- button.js
- plan-fields.js
- metadata-quality.js
- ai-builder-api.js
- handbook-export.js
- mock-analytics.js
- api.js
- omni-datamapper.js
- inspector-panel.js
- spec.js
- metadata-templates.js
- ai-fallback.test.js
- github.js
- package.js
- queryAll
- mock-omni.js
- readme-screenshots.js
- with
- background.js
- plan-editor-ui.js
- Verified bugs in v1.6.0
- deepElements
- showcase.js
- SaralForce Privacy Policy
- ref_node_assert
- release-state.js
- analytics-api.js
- list-view.js
- mock-sandboxes.js
- index.js
- ai-flows.test.js
- scripts
- copy-react.cjs
- mock-github.js
- mock-access-metadata.js
- mock-flows.js
- visual-snapshots.js
- XML
- core/metadata.js
- sessionError
- logs.js
- dashboard.js
- theme.js
- org-guide-data.js
- inspector.js
- decompile.js
- compile.js
- ai-flows-api.js
- flow-xml.js
- apex-lint.js
- omni-datamapper.test.js
- shared/csv.js
- runApiNamesToggle
- init

## God Nodes (most connected - your core abstractions)
1. `App` - 98 edges
2. `DeployView()` - 69 edges
3. `useFfSession()` - 60 edges
4. `HistoryView()` - 55 edges
5. `confirmDialog()` - 50 edges
6. `escapeSoqlString()` - 50 edges
7. `safeCopyText()` - 49 edges
8. `queryAll()` - 45 edges
9. `downloadText()` - 44 edges
10. `bytesToText()` - 42 edges

## Surprising Connections (you probably didn't know these)
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
- `finish()` --indirect_call--> `ctx()`  [INFERRED]
  addon/core/ai-builder/engine.js → test/unit/manual-steps.test.js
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

## Communities (109 total, 1 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.06
Nodes (100): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), endpointKind(), flowOutsideReasons() (+92 more)

### Community 1 - "deploy.js"
Cohesion: 0.05
Nodes (65): ALL_TYPES, arr(), assembleParentFile(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES (+57 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (59): bestTabSetting(), explainTabAccess(), tabAccessReport(), appTabsResolveCurrentUserId(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+51 more)

### Community 3 - "object-creator.js"
Cohesion: 0.06
Nodes (51): CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState(), loadPersistedState(), oldestOtherHostChat() (+43 more)

### Community 4 - "App"
Cohesion: 0.06
Nodes (9): buildChatEntry(), chatToState(), upsertChat(), matchProfileFullName(), postToParent(), escapeSoqlString(), ffSetSession(), App (+1 more)

### Community 5 - "release-deploy.js"
Cohesion: 0.07
Nodes (62): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+54 more)

### Community 6 - "release-ui.js"
Cohesion: 0.08
Nodes (55): permissionHolders(), inRange(), trustedDate(), chunkMembers(), compareCounts(), compKey(), dependencyGaps(), expandMemberKeys() (+47 more)

### Community 7 - "useFfSession"
Cohesion: 0.14
Nodes (44): ffFmtRelative(), fmtDateTime(), fmtNum(), fmtSfCell(), kickSfTzFetch(), useSfTimeZoneTick(), ffFmtTs(), ApexJobsCard() (+36 more)

### Community 8 - "import.js"
Cohesion: 0.16
Nodes (28): countCsvRecords(), decodeCsvBytes(), sf, ffBulkFetch(), ffBulkIngestClose(), ffBulkIngestCreate(), ffBulkIngestResults(), ffBulkIngestStatus() (+20 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (23): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError() (+15 more)

### Community 10 - "tabs/soql.js"
Cohesion: 0.09
Nodes (46): explainSoql(), soqlFromText(), suggestSoqlFix(), _ffApiMode, ffApiModeOf(), ffApiPath(), ffAutoApi(), _ffDescribeCache (+38 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.09
Nodes (44): layoutGraph(), noOverlap(), sizeOf(), wrapText(), aiInputFor(), anchor(), apexFacts(), areaRanking() (+36 more)

### Community 12 - "apex.js"
Cohesion: 0.13
Nodes (29): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+21 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.16
Nodes (31): isSfId(), buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn() (+23 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (56): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, communityRest, contacts (+48 more)

### Community 15 - "confirmDialog"
Cohesion: 0.14
Nodes (29): abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll(), parseStackTrace() (+21 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.06
Nodes (43): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+35 more)

### Community 17 - "report-spec.js"
Cohesion: 0.14
Nodes (26): reportKind, arr(), CHART_FROM_SF, CHART_TYPES, chartRowsFromRun(), chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS (+18 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (34): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+26 more)

### Community 19 - "log-profile.js"
Cohesion: 0.14
Nodes (21): parseLimitUsage(), describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms() (+13 more)

### Community 20 - "flow-story.js"
Cohesion: 0.13
Nodes (36): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+28 more)

### Community 21 - "llm-service.js"
Cohesion: 0.09
Nodes (21): setShowUsageToast(), openInspectorInNewTab(), GITHUB_ORIGIN, saveGithubConfig(), testGithub(), getCelebrateVariant(), getModelOptions(), setCelebrateVariant() (+13 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.08
Nodes (45): FLOW_KIND_LABEL, handbookPrompt(), checklistProgress(), businessPrompt(), eli5Batches(), askOrg(), orgGuideBusiness(), orgGuideEli5() (+37 more)

### Community 23 - "ai-builder.test.js"
Cohesion: 0.11
Nodes (30): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+22 more)

### Community 24 - "ai-flows-ui.js"
Cohesion: 0.21
Nodes (20): addRecent(), AiFlows(), condText(), errText(), FaultTool(), FixIt(), FlowChat(), FlowPicker() (+12 more)

### Community 25 - "llm.js"
Cohesion: 0.11
Nodes (37): abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY, aiBigLimit(), aiBudget(), aiLean(), aiReuse() (+29 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (46): splitParentFile(), dataMapperFiles(), omniProcessFiles(), applyZip(), baseObject(), comp(), critRule(), deployResultXml() (+38 more)

### Community 27 - "release-impact.js"
Cohesion: 0.12
Nodes (31): codeMentions(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings(), id15(), pct() (+23 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.13
Nodes (34): addPath(), counts(), diffCsvRows(), extractSteps(), formulas(), healthChecks(), ioTree(), loadObjects() (+26 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.16
Nodes (29): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+21 more)

### Community 30 - "ai-usage.js"
Cohesion: 0.10
Nodes (50): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+42 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (33): action, default_icon, default_title, background, service_worker, type, commands, open-object-creator (+25 more)

### Community 32 - "release-manual.js"
Cohesion: 0.22
Nodes (16): detectSteps(), mergeRunbook(), names(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt() (+8 more)

### Community 33 - "metadata-templates.js"
Cohesion: 0.10
Nodes (27): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), CMDT_FIELD_TYPES, AURA_INTERFACES, AURA_TEMPLATES (+19 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.12
Nodes (30): API_NAME_MAX_BASE, DEFAULT_AUTONUMBER_FORMAT, FIELD_TYPE_ALIASES, FIELD_TYPE_VALUES, FIELD_TYPES, findBalancedEnd(), firstObjectIn(), FORMULA_WORDS (+22 more)

### Community 35 - "tabs/access.js"
Cohesion: 0.06
Nodes (78): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), combineAccess(), COMPARE_PARTS (+70 more)

### Community 36 - "El"
Cohesion: 0.22
Nodes (3): El, el(), item()

### Community 37 - "metadata-views.js"
Cohesion: 0.11
Nodes (49): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+41 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.11
Nodes (36): escapeSoqlString(), userPermSources(), explainMetadata(), currentHost(), openMetadataInTab(), orgApiVersions(), loadEditDraft(), queryAll() (+28 more)

### Community 39 - "omni-api.js"
Cohesion: 0.11
Nodes (32): fromRecords(), mapperType(), recordToTags(), sourcesNote(), allFields(), allRecords(), builderUrl(), capCache (+24 more)

### Community 40 - "compKey"
Cohesion: 0.15
Nodes (18): analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX(), NO_NAMED_WHY(), normalizeProblem() (+10 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.12
Nodes (33): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+25 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "handbook-plus.js"
Cohesion: 0.15
Nodes (28): An, accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), explainFlexiPage(), lc() (+20 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.16
Nodes (24): auraMeta(), classMeta(), compileErrorText(), draftPackage(), draftTestOptions(), esc(), isTest(), PACKAGE_KINDS (+16 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.18
Nodes (23): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), EDITABLE_KINDS, editDraftFromSource(), langForPath() (+15 more)

### Community 46 - "llm-service.js"
Cohesion: 0.15
Nodes (24): CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins(), checkProviderNetworkAccess(), effectiveBaseUrl(), ensureProviderAccess(), FIXED_PROVIDER_ORIGINS, getCachedModels() (+16 more)

### Community 47 - "package.json"
Cohesion: 0.09
Nodes (28): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+20 more)

### Community 48 - "ai.js"
Cohesion: 0.12
Nodes (34): lintText(), AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly() (+26 more)

### Community 49 - "tabs/access.js"
Cohesion: 0.12
Nodes (47): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), sourceMemberDeletes(), allTypes(), mergeMembers() (+39 more)

### Community 50 - "export.js"
Cohesion: 0.19
Nodes (20): endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), formatSoql(), ffBulkPoll(), ffBulkQueryCreate(), ffBulkQueryResults(), ffBulkQueryStatus() (+12 more)

### Community 51 - "release-store.js"
Cohesion: 0.09
Nodes (58): componentsFromZip(), mergeZipFiles(), typeLabel(), DRIFT_LABELS, formatBytes(), keyLabel(), lastReleaseAt(), nextVersion() (+50 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.12
Nodes (24): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Metadata draft editor and Check compile, Export (Data API / Bulk API 2.0), Import (+16 more)

### Community 53 - "sharing-compare.js"
Cohesion: 0.16
Nodes (22): ACCESS, buildSharingPageMatrix(), describeSharingDiff(), differs(), markUnreadSharing(), objOfKey(), SETTING_LABELS, settingLabel() (+14 more)

### Community 54 - "cmdt-data.js"
Cohesion: 0.23
Nodes (21): cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult(), toApiName() (+13 more)

### Community 55 - "button.js"
Cohesion: 0.21
Nodes (22): applyLauncherPos(), clampPx(), closeOrgLogins(), closeSidebar(), closeUserPopup(), createButton(), defaultPx(), dismissLauncherTip() (+14 more)

### Community 56 - "plan-fields.js"
Cohesion: 0.30
Nodes (10): describeFieldType(), describeToProposal(), EXISTING_EDITABLE, existingFieldChanges(), fieldDefaults(), fieldDetailSummary(), NEEDS_DETAILS, permissionSetNameFor() (+2 more)

### Community 57 - "metadata-quality.js"
Cohesion: 0.19
Nodes (20): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+12 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.12
Nodes (37): coerceValue(), isSfId(), MAX_RECORDS, normalizeRecordSpec(), activeUsers(), AI_BUILDER_API, allObjects(), cache (+29 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.20
Nodes (19): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+11 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "api.js"
Cohesion: 0.29
Nodes (17): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+9 more)

### Community 62 - "omni-datamapper.js"
Cohesion: 0.14
Nodes (24): buildModel(), checkSample(), diffDataMappers(), diffSummary(), ENTITIES, filterText(), HEADER, leafPaths() (+16 more)

### Community 63 - "inspector-panel.js"
Cohesion: 0.19
Nodes (15): INSPECTOR_TABS, InspectorPanel(), SessionBar(), TAB_ROW2, metadataTargetFromUrl(), FF_TRIM_KEYS, ffAtLeast(), ffClone() (+7 more)

### Community 64 - "spec.js"
Cohesion: 0.17
Nodes (20): addFaultHandling(), arr(), autoFixFlow(), diffSpecs(), directFix(), ELEMENT_LABEL, FAULTABLE, FLOW_TYPES (+12 more)

### Community 65 - "metadata-templates.js"
Cohesion: 0.24
Nodes (22): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), auraFiles(), buildDraft(), fieldLabel() (+14 more)

### Community 66 - "ai-fallback.test.js"
Cohesion: 0.19
Nodes (10): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+2 more)

### Community 67 - "github.js"
Cohesion: 0.15
Nodes (23): base64ToBytes(), bytesToBase64(), crc32(), CRC_TABLE, dec, deflateRaw(), enc, inflateRaw() (+15 more)

### Community 68 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 69 - "queryAll"
Cohesion: 0.20
Nodes (20): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+12 more)

### Community 70 - "mock-omni.js"
Cohesion: 0.18
Nodes (18): BOOL_TAGS, dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula(), item() (+10 more)

### Community 71 - "readme-screenshots.js"
Cohesion: 0.15
Nodes (21): click(), clickable(), first(), FROZEN_TIME, main(), measureSpots(), metadataItem(), newPage() (+13 more)

### Community 72 - "with"
Cohesion: 0.12
Nodes (16): runs-on, steps, jobs, check, name, on, pull_request, push (+8 more)

### Community 73 - "background.js"
Cohesion: 0.06
Nodes (87): CAPTURE_MESSAGES, captureKey(), checkCapture(), currentCapture(), getAllCookies(), getCookie(), handleCapture(), handleVault() (+79 more)

### Community 74 - "plan-editor-ui.js"
Cohesion: 0.20
Nodes (18): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+10 more)

### Community 75 - "Verified bugs in v1.6.0"
Cohesion: 0.19
Nodes (14): Getting around (launcher, tool bar, tours), SaralForce v2.0 Discovery Report, Proposed architecture direction, Verified bugs in v1.6.0, Code health findings, Session id leaked to page sessionStorage, SaralForce v2.0 Plan, Decision: no build step, native ES modules (+6 more)

### Community 76 - "deepElements"
Cohesion: 0.24
Nodes (10): apiFieldKind(), apiNamesToast(), buildApiChip(), buildApiKindChip(), copyApiText(), copyTextPlain(), deepElements(), ensureApiNamesStyle() (+2 more)

### Community 77 - "showcase.js"
Cohesion: 0.15
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "ref_node_assert"
Cohesion: 0.13
Nodes (10): cleanDetail(), friendlyError(), RULES, FF_CRC_TABLE, ffCrc32(), ffXmlEscape(), ffZipStore(), toXlsxBlob() (+2 more)

### Community 80 - "release-state.js"
Cohesion: 0.16
Nodes (18): dateInZone(), daysAgoInZone(), offsetAt(), parts(), whenInZone(), zoneMidnight(), putSession(), gitCache (+10 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.12
Nodes (23): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES, folderApply(), folderContext() (+15 more)

### Community 82 - "list-view.js"
Cohesion: 0.21
Nodes (15): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), listViewXml(), normalizeListViewSpec() (+7 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.11
Nodes (22): groupKind, list(), normalizeGroupSpec(), str(), HANDOFF_KINDS, AREAS, KINDS, API_NAME_RE (+14 more)

### Community 85 - "ai-flows.test.js"
Cohesion: 0.17
Nodes (14): chatSystem(), chatUser(), contextText(), parsePlan(), planSystem(), planUser(), SAMPLES, specSystem() (+6 more)

### Community 86 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, copy-react, dev, lint, package, readme-shots, snapshots, test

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

### Community 91 - "visual-snapshots.js"
Cohesion: 0.12
Nodes (10): [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS, THEMES, files, inspectorDir (+2 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "core/metadata.js"
Cohesion: 0.22
Nodes (16): asList(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES, FLOW_TYPES, flowSteps() (+8 more)

### Community 95 - "logs.js"
Cohesion: 0.09
Nodes (44): applyDefaultLimit(), escapeSoqlLike(), FORMAT_MAJORS, FORMAT_MINORS, maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit() (+36 more)

### Community 96 - "dashboard.js"
Cohesion: 0.23
Nodes (12): COMPONENT_TYPES, dashboardApiName(), dashboardKind, dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc() (+4 more)

### Community 97 - "theme.js"
Cohesion: 0.18
Nodes (13): applyTheme(), getThemePreference(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark() (+5 more)

### Community 98 - "org-guide-data.js"
Cohesion: 0.30
Nodes (13): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+5 more)

### Community 99 - "inspector.js"
Cohesion: 0.24
Nodes (13): defaultApiVersion, getMyDomain(), startSalesforceLogin(), Constants, getBrowserType(), getClientId(), getExtensionId(), getPKCEParameters() (+5 more)

### Community 100 - "decompile.js"
Cohesion: 0.20
Nodes (12): arr(), connectorKeys, decompileFlow(), ELEMENT_KEYS, GENERATED, mergeKept(), OP_BACK, target() (+4 more)

### Community 101 - "compile.js"
Cohesion: 0.28
Nodes (7): compileFlow(), logicOf(), nextWeekday(), RECORD_TRIGGER, SCHEDULE, VAR_DATATYPE, WEEKDAYS

### Community 102 - "ai-flows-api.js"
Cohesion: 0.36
Nodes (11): flowBuilderPath(), host(), orgUrl(), activateFlow(), flowExists(), loadFlowVersion(), quote(), saveFlow() (+3 more)

### Community 103 - "flow-xml.js"
Cohesion: 0.33
Nodes (9): ELEMENT_LISTS, esc(), flowPackageXml(), flowToXml(), NODE_LISTS, orderedKeys(), writeValue(), isSandbox() (+1 more)

### Community 104 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 105 - "omni-datamapper.test.js"
Cohesion: 0.24
Nodes (11): decodeXml(), fieldRefs(), flatFields(), parseDataMapper(), referencesTo(), searchDataMappers(), dataMapperFromText(), demo (+3 more)

### Community 106 - "shared/csv.js"
Cohesion: 0.47
Nodes (7): csvEscape(), guardFormula(), parseCsv(), toCsv(), columnsOf(), flattenRecord(), stripAttributes()

### Community 107 - "runApiNamesToggle"
Cohesion: 0.25
Nodes (9): getRecordInfo(), labelMapFromDescribe(), labelMapFromRecord(), labelMapFromSections(), parseSetupContext(), reportApiNamesState(), runApiNamesToggle(), sfFetchJson() (+1 more)

### Community 108 - "init"
Cohesion: 0.43
Nodes (8): checkSaveOffer(), fillPendingLogin(), getHostFromUrl(), init(), isLoginPage(), sendToExtension(), showSavePrompt(), watchLoginForm()

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer`, `Code Coverage` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 633 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `inspector-panel.js` to `ai-fallback.test.js`, `inspector.js`, `object-creator.js`, `background.js`, `llm-service.js`, `SaralForce browser extension`, `llm-service.js`, `button.js`, `manifest.json`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05907247399047787 - nodes in this community are weakly interconnected._
- **Why does `Settings and AI providers (Free test provider)` connect `SaralForce Privacy Policy` to `docs/FEATURES.md`, `llm-service.js`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05052631578947368 - nodes in this community are weakly interconnected._
- **Why does `docs/FEATURES.md` connect `docs/FEATURES.md` to `Verified bugs in v1.6.0`, `SaralForce Privacy Policy`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._