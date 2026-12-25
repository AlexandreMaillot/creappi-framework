# 02 - Direct

Get the sheet that every other agent follows.

## Input

`demande.md`.

## Process

1. Call the `modele-direction` agent with the paths of `demande.md`, of the references and of [contract.md](../references/contract.md).
2. Read `fiche.md` against `demande.md`.
   - Criterion that no image or measure can check: return to step 1 with that defect.
   - Camera, light, real size or motion left open: return to step 1 with that defect.
3. Read [sculpt](03-sculpt.md).

## Output

`fiche.md`, true to the request.
