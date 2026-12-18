-- Up Migration

UPDATE billers SET adapter_code = code
WHERE (code, adapter_code) IN (('ELECTROCO','ElectroCo'), ('AQUACO','AquaCo'), ('TOPUPNET','TopUpNet'));

-- Down Migration

-- The old mixed-case codes prevented the factory from resolving these adapters.
SELECT 1;
