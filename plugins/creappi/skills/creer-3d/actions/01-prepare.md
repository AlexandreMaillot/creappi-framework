# 01 - Prepare

Know what to make and have the tools ready.

## Input

The user's words and the project's own material.

## Process

1. Look in the project for each line of the table below, then for models and 3D scripts already made.
2. Ask only what is still missing and changes the result, in the user's language, in one message.
   - Remote or unattended run without any means to ask: keep the defaults and mark them as assumed.

| Question | Default |
| --- | --- |
| What must be made? | none, the user says it |
| What is it for? | images of a moving object on a transparent background |
| Which motions? | none, a still model |
| At which size will it be seen? | 100 points high |
| Which reference must it resemble? | the validated drawings of the project |

3. Create the working folder `~/3d/<slug>/`, outside the repository.
4. Write `demande.md` in that folder: the user's words copied exactly, then each answer, marked as given, found or assumed, with the paths of the references.
5. Install the tools in that folder with `python3 -m venv env && env/bin/pip install bpy numpy pillow scipy scikit-image numba`.
   - `bpy` refused by the Python version: use an installed Blender with `blender -b -P <script>.py`.
6. Run `env/bin/python -c "import bpy, numpy, PIL, skimage"` and fix the installation until it passes.
7. Read [direct](02-direct.md).

## Output

`demande.md` and a working `env/`.
